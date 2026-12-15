// Low-precision number formats for the lesson 5.6 widget: float16 and bfloat16 rounding of float32 values,
// and what happens to real gradients at different loss scales. Matches PyTorch's casts; see tests/fixtures/precision-ref.json.
import { GRADS } from '@/lib/precision-data';

export type Format = 'fp16' | 'bf16' | 'fp32';

export interface FormatSpec {
  id: Format;
  label: string;
  /** Bits of mantissa (fraction) stored. */
  mantissa: number;
  /** Exponent of the smallest normal number. */
  emin: number;
  /** Exponent of the largest finite number. */
  emax: number;
}

export const FORMATS: Record<Format, FormatSpec> = {
  fp32: { id: 'fp32', label: 'float32', mantissa: 23, emin: -126, emax: 127 },
  fp16: { id: 'fp16', label: 'float16', mantissa: 10, emin: -14, emax: 15 },
  bf16: { id: 'bf16', label: 'bfloat16', mantissa: 7, emin: -126, emax: 127 },
};

export const maxFinite = (f: FormatSpec) => (2 - 2 ** -f.mantissa) * 2 ** f.emax;
export const minNormal = (f: FormatSpec) => 2 ** f.emin;
export const minSubnormal = (f: FormatSpec) => 2 ** (f.emin - f.mantissa);

/** Rounds half to even, the IEEE default. */
function roundHalfEven(t: number): number {
  const f = Math.floor(t);
  const d = t - f;
  if (d > 0.5) return f + 1;
  if (d < 0.5) return f;
  return f % 2 === 0 ? f : f + 1;
}

/** Rounds a value (taken as float32 first) to the nearest representable value of the format. */
export function roundTo(x: number, format: Format): number {
  const f = FORMATS[format];
  const v = Math.fround(x);
  if (!Number.isFinite(v) || v === 0) return v;
  const a = Math.abs(v);
  let e = Math.floor(Math.log2(a));
  if (2 ** e > a) e -= 1;
  if (2 ** (e + 1) <= a) e += 1;
  const q = 2 ** (Math.max(e, f.emin) - f.mantissa); // spacing between neighbouring values here
  const r = roundHalfEven(a / q) * q;
  if (r > maxFinite(f)) return Math.sign(v) * Infinity;
  return Math.sign(v) * r;
}

export type Category = 'zero' | 'subnormal' | 'normal' | 'overflow';

/** What happens to one value stored in the format: lost to zero, stored with reduced precision, stored normally, or overflowed. */
export function categorise(x: number, format: Format): Category {
  const r = roundTo(x, format);
  if (r === 0) return 'zero';
  if (!Number.isFinite(r)) return 'overflow';
  return Math.abs(r) < minNormal(FORMATS[format]) ? 'subnormal' : 'normal';
}

export interface Counts {
  zero: number;
  subnormal: number;
  normal: number;
  overflow: number;
}

/** Counts how the sample of real gradients fares when multiplied by 2^scaleExp and stored in the format. */
export function gradientCounts(format: Format, scaleExp: number, grads: ArrayLike<number> = GRADS): Counts {
  const c: Counts = { zero: 0, subnormal: 0, normal: 0, overflow: 0 };
  const s = 2 ** scaleExp;
  for (let i = 0; i < grads.length; i++) c[categorise(Math.fround(grads[i] * s), format)]++;
  return c;
}

/** log10 of each scaled gradient, for the histogram. */
export function scaledLog10(scaleExp: number, grads: ArrayLike<number> = GRADS): number[] {
  const out: number[] = [];
  for (let i = 0; i < grads.length; i++) out.push(Math.log10(grads[i]) + scaleExp * Math.LOG10E * Math.LN2);
  return out;
}

/** w + u computed in the format: both stored in it, then the sum rounded to it (as a low-precision weight update would be). */
export function addIn(w: number, u: number, format: Format): number {
  return roundTo(roundTo(w, format) + roundTo(u, format), format);
}
