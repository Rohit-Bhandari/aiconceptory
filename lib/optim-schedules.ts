// Optimisers and learning-rate schedules on a small network, for the lesson 5.4 widget.
// A 2-16-16-1 tanh network learns the two-moons data with mini-batches of 10 for 500 steps.
// Every step matches PyTorch's SGD, Adam and AdamW in float64; see tests/fixtures/optim-norm-ref.json.
import { MOONS_TRAIN, MOONS_TEST, type Row } from '@/lib/moons-data';
import { gaussian } from '@/lib/init-stats';
import { seeded } from '@/lib/stats';

export type Optimiser = 'sgd' | 'adam' | 'adamw';
export type Schedule = 'constant' | 'step' | 'cosine' | 'warmcos' | 'wsd';

export const STEPS = 500;
export const BATCH = 10;
export const WARMUP = 25;
export const EVAL_EVERY = 5;
const SIZES = [2, 16, 16, 1];

export const OPTIMISERS: { id: Optimiser; label: string }[] = [
  { id: 'sgd', label: 'SGD + momentum (0.9)' },
  { id: 'adam', label: 'Adam' },
  { id: 'adamw', label: 'AdamW' },
];

export const SCHEDULES: { id: Schedule; label: string; note: string }[] = [
  { id: 'constant', label: 'Constant', note: 'The same learning rate throughout' },
  { id: 'step', label: 'Step decay', note: 'Multiplied by 0.1 at 50% and again at 75% of training' },
  { id: 'cosine', label: 'Cosine', note: 'Half a cosine wave from the peak down to 0' },
  { id: 'warmcos', label: 'Warm-up + cosine', note: 'Linear warm-up for 25 steps, then cosine down to 10% (GPT-3 style)' },
  { id: 'wsd', label: 'Warm-up, stable, decay', note: 'Warm-up, hold, then a linear decay to 0 over the last 20%' },
];

export const LEARNING_RATES = [0.001, 0.003, 0.01, 0.03, 0.1, 0.3, 1];
export const WEIGHT_DECAYS = [0, 0.01, 0.1];

/** Multiplier on the peak learning rate at step t (0-based), as a PyTorch LambdaLR would apply it. */
export function scheduleFactor(s: Schedule, t: number, T = STEPS, W = WARMUP): number {
  switch (s) {
    case 'constant':
      return 1;
    case 'step':
      return t < T * 0.5 ? 1 : t < T * 0.75 ? 0.1 : 0.01;
    case 'cosine':
      return 0.5 * (1 + Math.cos((Math.PI * t) / T));
    case 'warmcos':
      if (t < W) return (t + 1) / W;
      return 0.1 + 0.9 * 0.5 * (1 + Math.cos((Math.PI * (t - W)) / (T - W)));
    case 'wsd': {
      if (t < W) return (t + 1) / W;
      const d = Math.floor(T * 0.8);
      return t < d ? 1 : (T - t) / (T - d);
    }
  }
}

const scale = (r: Row) => [(r[0] - 5) / 2.5, (r[1] - 5) / 2.5];
const TRAIN_X = MOONS_TRAIN.map(scale);
const TRAIN_Y = MOONS_TRAIN.map((r) => r[2]);
const TEST_X = MOONS_TEST.map(scale);
const TEST_Y = MOONS_TEST.map((r) => r[2]);

/** Fisher-Yates shuffle driven by mulberry32, so every run sees the same mini-batches. */
export function shuffled(r: () => number, n: number): number[] {
  const idx = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  return idx;
}

let orderCache: number[] | null = null;
function batchOrder(): number[] {
  if (!orderCache) {
    const r = seeded(7);
    const o: number[] = [];
    while (o.length < STEPS * BATCH) o.push(...shuffled(r, TRAIN_X.length));
    orderCache = o;
  }
  return orderCache;
}

/** Parameters as flat arrays: weights are out x in, row-major. Even indices are weights, odd are biases. */
export function initParams(): Float64Array[] {
  const ps: Float64Array[] = [];
  for (let l = 0; l < SIZES.length - 1; l++) {
    const i = SIZES[l];
    const o = SIZES[l + 1];
    const w = gaussian(11 + l, o * i).map((v) => v * Math.sqrt(1 / i));
    ps.push(w, new Float64Array(o));
  }
  return ps;
}

/** Forward and (optionally) backward pass for mean binary cross-entropy over the given rows. */
export function lossAndGrad(ps: Float64Array[], rows: number[], X = TRAIN_X, Y = TRAIN_Y, wantGrad = true) {
  const nL = SIZES.length - 1;
  const grads = wantGrad ? ps.map((p) => new Float64Array(p.length)) : [];
  let loss = 0;
  const n = rows.length;
  for (const k of rows) {
    // forward, keeping each layer's output
    const acts: Float64Array[] = [Float64Array.from(X[k])];
    for (let l = 0; l < nL; l++) {
      const i = SIZES[l];
      const o = SIZES[l + 1];
      const W = ps[2 * l];
      const b = ps[2 * l + 1];
      const a = acts[l];
      const z = new Float64Array(o);
      for (let r = 0; r < o; r++) {
        let s = b[r];
        for (let c = 0; c < i; c++) s += W[r * i + c] * a[c];
        z[r] = l < nL - 1 ? Math.tanh(s) : s;
      }
      acts.push(z);
    }
    const logit = acts[nL][0];
    const y = Y[k];
    // stable BCE with logits: max(z, 0) - z y + log(1 + e^-|z|)
    loss += Math.max(logit, 0) - logit * y + Math.log1p(Math.exp(-Math.abs(logit)));
    if (!wantGrad) continue;
    let delta = new Float64Array([(1 / (1 + Math.exp(-logit)) - y) / n]);
    for (let l = nL - 1; l >= 0; l--) {
      const i = SIZES[l];
      const o = SIZES[l + 1];
      const W = ps[2 * l];
      const a = acts[l];
      const gW = grads[2 * l];
      const gb = grads[2 * l + 1];
      const prev = new Float64Array(i);
      for (let r = 0; r < o; r++) {
        gb[r] += delta[r];
        for (let c = 0; c < i; c++) {
          gW[r * i + c] += delta[r] * a[c];
          prev[c] += W[r * i + c] * delta[r];
        }
      }
      if (l > 0) for (let c = 0; c < i; c++) prev[c] *= 1 - a[c] * a[c];
      delta = prev;
    }
  }
  return { loss: loss / n, grads };
}

export interface RunConfig {
  optimiser: Optimiser;
  lr: number;
  weightDecay: number;
  schedule: Schedule;
}

export interface RunResult {
  /** Learning rate used at each step. */
  lr: number[];
  /** Full training-set loss before training and after every EVAL_EVERY steps. */
  loss: number[];
  finalLoss: number;
  testAccuracy: number;
  diverged: boolean;
  params: Float64Array[];
}

/**
 * Trains the network. Weight decay applies to the weight matrices only (not biases), as in common practice.
 * SGD and Adam add it to the gradient (L2); AdamW shrinks the weights directly (decoupled).
 */
export function train(cfg: RunConfig): RunResult {
  const ps = initParams();
  const order = batchOrder();
  const all = TRAIN_X.map((_, i) => i);
  const state = ps.map((p) => ({ m: new Float64Array(p.length), v: new Float64Array(p.length), started: false }));
  const lrs: number[] = [];
  const losses = [lossAndGrad(ps, all, TRAIN_X, TRAIN_Y, false).loss];
  const b1 = 0.9;
  const b2 = 0.999;
  const eps = 1e-8;
  let diverged = false;
  for (let t = 0; t < STEPS; t++) {
    const lr = cfg.lr * scheduleFactor(cfg.schedule, t);
    lrs.push(lr);
    const { grads } = lossAndGrad(ps, order.slice(t * BATCH, (t + 1) * BATCH));
    const step = t + 1;
    ps.forEach((p, k) => {
      const g = grads[k];
      const wd = k % 2 === 0 ? cfg.weightDecay : 0;
      const st = state[k];
      if (cfg.optimiser === 'sgd') {
        for (let j = 0; j < p.length; j++) {
          const gj = g[j] + wd * p[j];
          st.m[j] = st.started ? 0.9 * st.m[j] + gj : gj;
          p[j] -= lr * st.m[j];
        }
        st.started = true;
      } else {
        const bc1 = 1 - b1 ** step;
        const bc2 = 1 - b2 ** step;
        for (let j = 0; j < p.length; j++) {
          let gj = g[j];
          if (cfg.optimiser === 'adamw') p[j] *= 1 - lr * wd;
          else gj += wd * p[j];
          st.m[j] = b1 * st.m[j] + (1 - b1) * gj;
          st.v[j] = b2 * st.v[j] + (1 - b2) * gj * gj;
          const denom = Math.sqrt(st.v[j]) / Math.sqrt(bc2) + eps;
          p[j] -= (lr / bc1) * (st.m[j] / denom);
        }
      }
    });
    if ((t + 1) % EVAL_EVERY === 0) {
      const l = lossAndGrad(ps, all, TRAIN_X, TRAIN_Y, false).loss;
      losses.push(l);
      if (!Number.isFinite(l)) diverged = true;
    }
  }
  const testAccuracy = accuracy(ps, TEST_X, TEST_Y);
  return { lr: lrs, loss: losses, finalLoss: losses[losses.length - 1], testAccuracy, diverged, params: ps };
}

export function predictLogit(ps: Float64Array[], x: number[]): number {
  let a = Float64Array.from(x);
  const nL = SIZES.length - 1;
  for (let l = 0; l < nL; l++) {
    const i = SIZES[l];
    const o = SIZES[l + 1];
    const z = new Float64Array(o);
    for (let r = 0; r < o; r++) {
      let s = ps[2 * l + 1][r];
      for (let c = 0; c < i; c++) s += ps[2 * l][r * i + c] * a[c];
      z[r] = l < nL - 1 ? Math.tanh(s) : s;
    }
    a = z;
  }
  return a[0];
}

export function accuracy(ps: Float64Array[], X = TEST_X, Y = TEST_Y): number {
  let ok = 0;
  X.forEach((x, i) => {
    if ((predictLogit(ps, x) > 0 ? 1 : 0) === Y[i]) ok++;
  });
  return ok / X.length;
}
