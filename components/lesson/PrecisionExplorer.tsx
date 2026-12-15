'use client';

import { useId, useMemo, useState } from 'react';
import { GRADS, ZERO_SHARE } from '@/lib/precision-data';
import { FORMATS, addIn, categorise, maxFinite, minNormal, minSubnormal, type Category, type Format } from '@/lib/precision';

const W = 340;
const H = 150;
const X0 = 8;
// x axis: binary exponent from -60 to +34 (about 1e-18 to 1e10)
const EMIN = -60;
const EMAX = 34;
const BIN = 2; // binary exponents per bar
const ex = (e: number) => X0 + ((e - EMIN) / (EMAX - EMIN)) * (W - 2 * X0);
const SCALES = [0, 4, 8, 12, 16, 20, 24, 28];
const UPDATES = [1e-2, 1e-3, 1e-4, 1e-5];
const COLOURS: Record<Category, string> = {
  normal: '#2563eb',
  subnormal: '#7c3aed',
  zero: 'var(--color-fd-foreground)',
  overflow: 'var(--color-fd-foreground)',
};
const pct = (n: number, d: number) => (n > 0 && (100 * n) / d < 0.05 ? 'under 0.1%' : `${((100 * n) / d).toFixed(1)}%`);
const gradients = (k: number) => (k === 1 ? 'one gradient' : `${k.toLocaleString('en-GB')} gradients`);
const fmtScale = (e: number) => (e === 0 ? '1 (no scaling)' : `2^${e} = ${(2 ** e).toLocaleString('en-GB')}`);

/** Exact binary exponent of a positive finite number (floor of log2), corrected so it never depends on rounding in Math.log2. */
function exponent(a: number) {
  let e = Math.floor(Math.log2(a));
  if (2 ** e > a) e -= 1;
  if (2 ** (e + 1) <= a) e += 1;
  return e;
}

export function PrecisionExplorer() {
  const id = useId();
  const [format, setFormat] = useState<Exclude<Format, 'fp32'>>('fp16');
  const [scaleExp, setScaleExp] = useState(0);
  const [update, setUpdate] = useState(1e-4);
  const f = FORMATS[format];

  const { bins, counts, maxBin } = useMemo(() => {
    const nb = Math.ceil((EMAX - EMIN) / BIN);
    const bins = Array.from({ length: nb }, () => ({ normal: 0, subnormal: 0, zero: 0, overflow: 0 }) as Record<Category, number>);
    const counts: Record<Category, number> = { normal: 0, subnormal: 0, zero: 0, overflow: 0 };
    const s = 2 ** scaleExp;
    for (let i = 0; i < GRADS.length; i++) {
      const v = Math.fround(GRADS[i] * s);
      const c = categorise(v, format);
      counts[c]++;
      const b = Math.min(nb - 1, Math.max(0, Math.floor((exponent(v) - EMIN) / BIN)));
      bins[b][c]++;
    }
    const maxBin = Math.max(...bins.map((b) => b.normal + b.subnormal + b.zero + b.overflow));
    return { bins, counts, maxBin };
  }, [format, scaleExp]);

  const n = GRADS.length;
  const lines = [
    { e: Math.log2(minSubnormal(f)), label: 'smallest' },
    { e: Math.log2(minNormal(f)), label: 'full precision from here' },
    { e: Math.log2(maxFinite(f)), label: 'largest' },
  ].filter((l) => l.e >= EMIN && l.e <= EMAX);

  let verdict: string;
  if (format === 'bf16')
    verdict = `bfloat16 keeps float32's 8 exponent bits, so it covers the same range (about 10⁻³⁸ to 10³⁸): every one of these gradients is stored, at any scale, and no loss scaling is needed. The price is precision: only 8 significant bits, about 2 to 3 decimal digits.`;
  else if (counts.overflow > 0)
    verdict = `Scaled too far: ${gradients(counts.overflow)} (${pct(counts.overflow, n)}) now ${counts.overflow === 1 ? 'exceeds' : 'exceed'} float16's largest value, 65,504, and become infinity. PyTorch's GradScaler spots the infinities, skips that optimiser step and halves the scale.`;
  else if (counts.zero > n * 0.01)
    verdict = `${pct(counts.zero, n)} of these gradients round to exactly zero in float16, and another ${pct(counts.subnormal, n)} lose precision below 6.1 × 10⁻⁵. Those weights stop learning. Multiply the loss by a scale factor before backward(), so every gradient is multiplied too, then divide it out before the optimiser step.`;
  else
    verdict = `With the loss scaled by ${(2 ** scaleExp).toLocaleString('en-GB')}, ${pct(counts.normal, n)} of the gradients are stored at full precision and ${counts.zero === 0 ? 'none are' : counts.zero === 1 ? 'only one is' : `only ${counts.zero} are`} lost. The optimiser divides the scale back out in float32, so the update is unchanged. GradScaler finds a scale like this automatically: it keeps doubling until something overflows, then backs off.`;

  const sum32 = addIn(1, update, 'fp32');
  const rows = (['fp32', 'bf16', 'fp16'] as const).map((k) => {
    const r = addIn(1, update, k);
    return { k, r, lost: r === 1 };
  });

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">
        3,000 real gradients flowing back through a network trained on Fashion-MNIST, plotted by size on a log scale. Choose a 16-bit format and how much to scale the loss before the backward pass, and see which gradients survive.
      </p>
      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm">
        <fieldset className="m-0 border-0 p-0">
          <legend className="text-xs text-fd-muted-foreground">Format</legend>
          <div className="mt-1 flex gap-3">
            {(['fp16', 'bf16'] as const).map((k) => (
              <label key={k} className="flex items-center gap-1">
                <input type="radio" name={`${id}-f`} checked={format === k} onChange={() => setFormat(k)} className="accent-fd-primary" />
                {FORMATS[k].label}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="flex items-center gap-2">
          <span>Loss scale</span>
          <select value={scaleExp} onChange={(e) => setScaleExp(Number(e.currentTarget.value))} className="rounded border border-fd-border bg-fd-background px-2 py-1">
            {SCALES.map((e) => (
              <option key={e} value={e}>
                {fmtScale(e)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Histogram of gradient sizes stored in ${f.label}`} className="mt-3 w-full rounded border border-fd-border bg-fd-background">
        {bins.map((b, i) => {
          const x = ex(EMIN + i * BIN) + 0.5;
          const w = ex(EMIN + BIN) - ex(EMIN) - 1;
          let y = H - 22;
          return (['normal', 'subnormal', 'zero', 'overflow'] as const).map((c) => {
            const h = maxBin ? (b[c] / maxBin) * (H - 50) : 0;
            y -= h;
            return h > 0 ? <rect key={`${i}-${c}`} x={x} y={y} width={w} height={h} fill={COLOURS[c]} fillOpacity={c === 'normal' ? 0.75 : 0.85} /> : null;
          });
        })}
        {lines.map((l) => (
          <g key={l.label}>
            <line x1={ex(l.e)} x2={ex(l.e)} y1={14} y2={H - 22} stroke="var(--color-fd-muted-foreground)" strokeDasharray="3 3" />
            <text x={ex(l.e) + (l.label === 'largest' ? -3 : 3)} y={12} fontSize={9} textAnchor={l.label === 'largest' ? 'end' : 'start'} fill="var(--color-fd-muted-foreground)">
              {l.label}
            </text>
          </g>
        ))}
        {[-16, -12, -8, -4, 0, 4, 8].map((d) => (
          <text key={d} x={ex(d / Math.log10(2))} y={H - 7} fontSize={10} textAnchor="middle" fill="var(--color-fd-muted-foreground)">
            {d === 0 ? '1' : `1e${d}`}
          </text>
        ))}
      </svg>
      <p className="m-0 mt-1 text-xs text-fd-muted-foreground">
        Gradient size after scaling (log scale). Blue: stored at full precision. Violet: stored with reduced precision (subnormal). Black: lost, rounded to zero (left) or to infinity (right). Another {(ZERO_SHARE * 100).toFixed(0)}% of this layer&apos;s gradients were exactly zero to begin with (inactive ReLUs).
      </p>

      <dl className="m-0 mt-3 grid grid-cols-2 gap-2 font-mono text-sm tabular-nums sm:grid-cols-4">
        <div>
          <dt className="font-sans text-xs text-fd-muted-foreground">Full precision</dt>
          <dd className="m-0" data-testid="normal">{pct(counts.normal, n)}</dd>
        </div>
        <div>
          <dt className="font-sans text-xs text-fd-muted-foreground">Reduced precision</dt>
          <dd className="m-0" data-testid="subnormal">{pct(counts.subnormal, n)}</dd>
        </div>
        <div>
          <dt className="font-sans text-xs text-fd-muted-foreground">Rounded to zero</dt>
          <dd className="m-0" data-testid="zero">{pct(counts.zero, n)}</dd>
        </div>
        <div>
          <dt className="font-sans text-xs text-fd-muted-foreground">Overflowed to ∞</dt>
          <dd className="m-0" data-testid="overflow">{pct(counts.overflow, n)}</dd>
        </div>
      </dl>
      <p role="status" aria-live="polite" className="m-0 mt-3 text-sm">
        {verdict}
      </p>

      <div className="mt-4 border-t border-fd-border pt-3 text-sm">
        <label className="flex flex-wrap items-center gap-2">
          <span>Add an update of</span>
          <select value={update} onChange={(e) => setUpdate(Number(e.currentTarget.value))} className="rounded border border-fd-border bg-fd-background px-2 py-1">
            {UPDATES.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
          <span>to a weight of 1:</span>
        </label>
        <table className="mt-2 font-mono text-sm tabular-nums" data-testid="update-table">
          <tbody>
            {rows.map(({ k, r, lost }) => (
              <tr key={k}>
                <th scope="row" className="pr-3 text-left font-sans font-normal">{FORMATS[k].label}</th>
                <td className="pr-3">{r.toPrecision(8)}</td>
                <td className="font-sans text-xs text-fd-muted-foreground">{lost ? 'update lost' : k === 'fp32' ? 'kept' : r === sum32 ? 'kept' : 'kept, rounded'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="m-0 mt-2 text-xs text-fd-muted-foreground">
          This is why mixed precision keeps a float32 master copy of the weights and does the optimiser step in float32: small updates to large weights vanish in 16-bit formats.
        </p>
      </div>
    </figure>
  );
}
