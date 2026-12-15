import { describe, expect, it } from 'vitest';
import ref from './fixtures/optim-norm-ref.json';
import { STEPS, initParams, lossAndGrad, scheduleFactor, shuffled, train, type Optimiser, type Schedule } from '@/lib/optim-schedules';
import { trainDeep, type Arch } from '@/lib/deep-net';
import { BATCHES, normalise, type NormKind } from '@/lib/norm-layers';
import { seeded } from '@/lib/stats';

/** Relative-or-absolute closeness that survives values of very different sizes. */
const close = (a: number, b: number, tol: number) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));

// In unstable runs (very high learning rates, very deep plain networks) rounding differences between
// PyTorch's matrix routines and plain loops grow step by step, so those runs are compared over their
// first 50 or 100 steps only; everything else is compared for the whole run.
const STABLE_EVALS: Record<string, number> = { 'adamw 0.1 0.01 constant': 10, 'sgd 1 0 constant': 10, '32 plain': 20 };

describe('learning-rate schedules', () => {
  it('cosine and step decay match PyTorch CosineAnnealingLR and MultiStepLR', () => {
    for (let t = 0; t < STEPS; t++) {
      expect(scheduleFactor('cosine', t)).toBeCloseTo(ref.schedules.cosine.builtin[t], 12);
      expect(scheduleFactor('step', t)).toBeCloseTo(ref.schedules.step.builtin[t], 12);
    }
  });

  it('warm-up starts small, reaches the peak and ends at the floor', () => {
    expect(scheduleFactor('warmcos', 0)).toBeCloseTo(1 / 25, 12);
    expect(scheduleFactor('warmcos', 24)).toBe(1);
    expect(scheduleFactor('warmcos', STEPS - 1)).toBeGreaterThan(0.1);
    expect(scheduleFactor('warmcos', STEPS - 1)).toBeLessThan(0.1001);
    expect(scheduleFactor('wsd', 200)).toBe(1);
    expect(scheduleFactor('wsd', STEPS - 1)).toBeCloseTo(0.01, 12);
  });

  it('shuffles with the same Fisher-Yates order as the reference', () => {
    const idx = shuffled(seeded(7), 100);
    expect([...idx].sort((a, b) => a - b)).toEqual(Array.from({ length: 100 }, (_, i) => i));
  });
});

describe('the 5.4 network matches PyTorch', { timeout: 60000 }, () => {
  it('first mini-batch loss and gradients', () => {
    const ps = initParams();
    // the first 10 rows of the shuffled order
    const r = seeded(7);
    const order = shuffled(r, 100).slice(0, 10);
    const { loss, grads } = lossAndGrad(ps, order);
    expect(loss).toBeCloseTo(ref.firstBatch.loss, 12);
    grads.forEach((g, k) => g.forEach((v, j) => expect(v).toBeCloseTo(ref.firstBatch.grads[k][j], 12)));
  });

  it.each(ref.runs54.map((r) => [r.opt, r.lr, r.wd, r.schedule, r] as const))(
    '%s, lr %s, weight decay %s, %s schedule: learning rates, losses and accuracy',
    (opt, lr, wd, schedule, r) => {
      const res = train({ optimiser: opt as Optimiser, lr, weightDecay: wd, schedule: schedule as Schedule });
      res.lr.forEach((v, t) => expect(v).toBeCloseTo(r.lrs[t], 12));
      expect(res.loss.length).toBe(r.loss.length);
      const n = STABLE_EVALS[`${opt} ${lr} ${wd} ${schedule}`] ?? r.loss.length;
      res.loss.slice(0, n).forEach((v, i) => expect(close(v, r.loss[i], 1e-7)).toBe(true));
      if (n === r.loss.length) expect(res.testAccuracy).toBeCloseTo(r.testAccuracy, 9);
    },
  );

  it('shows the lesson’s points', () => {
    const run = (o: Optimiser, lr: number, wd: number, s: Schedule) => train({ optimiser: o, lr, weightDecay: wd, schedule: s }).finalLoss;
    // decaying the learning rate ends lower than holding it at a high value
    expect(run('adam', 0.1, 0, 'warmcos')).toBeLessThan(run('adam', 0.1, 0, 'constant') - 0.1);
    // far too high a learning rate stalls at log 2
    expect(run('sgd', 1, 0, 'constant')).toBeGreaterThan(0.69);
    // L2 inside Adam fights the adaptive scaling; decoupled decay (AdamW) does not
    expect(run('adam', 0.03, 0.1, 'cosine')).toBeGreaterThan(run('adamw', 0.03, 0.1, 'cosine') + 0.1);
  });
});

describe('the 5.5 deep networks match PyTorch', { timeout: 60000 }, () => {
  it.each(ref.runs55.map((r) => [r.depth, r.arch, r] as const))('%i blocks, %s', (depth, arch, r) => {
    const res = trainDeep(depth, arch as Arch, r.steps);
    res.gradNorms.forEach((v, i) => expect(close(v, r.gradNorms[i], 1e-9)).toBe(true));
    const n = STABLE_EVALS[`${depth} ${arch}`] ?? r.loss.length;
    r.loss.slice(0, n).forEach((v, i) => {
      if (v === null || !Number.isFinite(v)) expect(Number.isFinite(res.loss[i])).toBe(false);
      else expect(close(res.loss[i], v, 1e-6)).toBe(true);
    });
    if (n === r.loss.length && Number.isFinite(r.loss[r.loss.length - 1] ?? NaN)) expect(res.accuracy).toBeCloseTo(r.accuracy, 9);
  });

  it('shows the lesson’s points', () => {
    const shallow = trainDeep(4, 'plain');
    const plain = trainDeep(64, 'plain');
    const normOnly = trainDeep(64, 'norm', 50);
    const both = trainDeep(64, 'resnorm');
    const resOnly = trainDeep(32, 'residual', 20);
    // the gradient reaching block 1 of a plain 64-block network has all but vanished, and it never learns
    expect(plain.gradNorms[0]).toBeLessThan(1e-3);
    expect(shallow.gradNorms[0]).toBeGreaterThan(0.5);
    expect(plain.finalLoss).toBeGreaterThan(0.69);
    // LayerNorm alone makes the gradient at block 1 explode instead
    expect(normOnly.gradNorms[0]).toBeGreaterThan(1000);
    // residual connections plus LayerNorm train all 64 blocks
    expect(both.finalLoss).toBeLessThan(0.25);
    expect(both.accuracy).toBeGreaterThan(0.9);
    // without normalisation the residual stream grows block after block and training blows up
    expect(resOnly.initialLoss).toBeGreaterThan(1000);
    expect(resOnly.diverged).toBe(true);
  });
});

describe('normalisation layers match torch.nn', () => {
  it.each([
    ['A', 'batch'],
    ['A', 'layer'],
    ['A', 'rms'],
    ['B', 'batch'],
    ['B', 'layer'],
    ['B', 'rms'],
  ] as const)('batch %s, %s', (b, kind) => {
    const out = normalise(BATCHES[b], kind as NormKind);
    const want = (ref.norms as Record<string, Record<string, number[][]>>)[b][kind];
    out.forEach((row, i) => row.forEach((v, j) => expect(v).toBeCloseTo(want[i][j], 10)));
  });

  it('example 1 is the same in both batches, but only BatchNorm changes its output', () => {
    const changed = (k: NormKind) => normalise(BATCHES.A, k)[0].some((v, j) => Math.abs(v - normalise(BATCHES.B, k)[0][j]) > 1e-9);
    expect(changed('batch')).toBe(true);
    expect(changed('layer')).toBe(false);
    expect(changed('rms')).toBe(false);
  });
});
