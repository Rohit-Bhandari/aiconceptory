import { describe, expect, it } from 'vitest';
import pref from './fixtures/precision-ref.json';
import cref from './fixtures/loss-curves-ref.json';
import { GRADS, ZERO_SHARE } from '@/lib/precision-data';
import { FORMATS, addIn, gradientCounts, maxFinite, minNormal, minSubnormal, roundTo, type Format } from '@/lib/precision';
import { CURVES } from '@/lib/loss-curves-data';
import { CASES, DIAGNOSES, check } from '@/lib/loss-curves';

describe('float16 and bfloat16 rounding matches PyTorch', () => {
  it('format limits', () => {
    expect(maxFinite(FORMATS.fp16)).toBe(65504);
    expect(minNormal(FORMATS.fp16)).toBe(2 ** -14);
    expect(minSubnormal(FORMATS.fp16)).toBe(2 ** -24);
    expect(maxFinite(FORMATS.bf16)).toBeCloseTo(3.3895313892515355e38, -30);
  });

  it.each(['fp16', 'bf16'] as const)('%s casts of %#', (f) => {
    const xs = pref.casts.x as number[];
    const want = (pref.casts as Record<string, number[]>)[f];
    xs.forEach((x, i) => expect(roundTo(x, f as Format)).toBe(want[i]));
  });

  it('the gradient sample is the one PyTorch produced', () => {
    expect(GRADS.length).toBe(pref.grads.length);
    pref.grads.forEach((g, i) => expect(GRADS[i]).toBe(Math.fround(g)));
    expect(ZERO_SHARE).toBeCloseTo(pref.zeroShare, 4);
  });

  it.each(Object.keys(pref.counts))('counts at loss scale 2^%s', (e) => {
    const want = (pref.counts as Record<string, Record<string, { zero: number; sub: number; normal: number; inf: number }>>)[e];
    for (const f of ['fp16', 'bf16'] as const) {
      const got = gradientCounts(f, Number(e));
      expect(got).toEqual({ zero: want[f].zero, subnormal: want[f].sub, normal: want[f].normal, overflow: want[f].inf });
    }
  });

  it('shows the lesson’s points', () => {
    // without scaling, float16 flushes a sixth of these gradients to zero; 2^16 rescues almost all; 2^28 overflows some
    expect(gradientCounts('fp16', 0).zero).toBeGreaterThan(400);
    expect(gradientCounts('fp16', 16).zero).toBeLessThan(10);
    expect(gradientCounts('fp16', 28).overflow).toBeGreaterThan(100);
    // bfloat16 keeps float32's range, so nothing is lost at any scale
    expect(gradientCounts('bf16', 0).normal).toBe(GRADS.length);
    // a small update to a weight of 1 vanishes in 16-bit formats, which is why master weights stay in float32
    expect(addIn(1, 1e-4, 'bf16')).toBe(1);
    expect(addIn(1, 1e-4, 'fp16')).toBe(1);
    expect(addIn(1, 1e-4, 'fp32')).toBeCloseTo(1.0001, 7);
  });
});

describe('loss-curve cases', () => {
  it('curves are the ones PyTorch recorded', () => {
    for (const [k, c] of Object.entries(CURVES)) {
      const want = (cref as Record<string, { train: (number | null)[]; val: (number | null)[]; acc: number[] }>)[k];
      for (const f of ['train', 'val', 'acc'] as const) {
        expect(c[f].length).toBe(want[f].length);
        c[f].forEach((v, i) => {
          const w = want[f][i];
          if (w === null) expect(Number.isNaN(v)).toBe(true);
          else expect(Math.abs(v - w)).toBeLessThan(6e-5);
        });
      }
    }
  });

  it('every case has a valid answer, and every diagnosis appears', () => {
    const ids = new Set(DIAGNOSES.map((d) => d.id));
    CASES.forEach((c) => expect(ids.has(c.answer)).toBe(true));
    expect(new Set(CASES.map((c) => c.answer)).size).toBe(DIAGNOSES.length);
    expect(check(CASES[0], CASES[0].answer).correct).toBe(true);
    expect(check(CASES[0], 'healthy').correct).toBe(false);
  });

  it('the curves show what each clue says', () => {
    const last = (a: number[]) => a[a.length - 1];
    expect(Math.min(...CURVES.softmax.train)).toBeGreaterThan(1.46);
    expect(last(CURVES.softmax.acc)).toBeGreaterThan(0.83);
    expect(CURVES.lr_high.train.every(Number.isNaN)).toBe(true);
    expect(last(CURVES.no_zero_grad.train)).toBeGreaterThan(500);
    expect(last(CURVES.shuffled.val)).toBeGreaterThan(Math.LN10);
    expect(last(CURVES.leak.acc)).toBeGreaterThan(0.93);
    expect(CURVES.raw.train[0]).toBeGreaterThan(10000);
    expect(last(CURVES.raw.train)).toBeCloseTo(Math.LN10, 2);
    const v = CURVES.overfit.val;
    expect(Math.min(...v)).toBeLessThan(last(v) - 0.3);
  });
});
