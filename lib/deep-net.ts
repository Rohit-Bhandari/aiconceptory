// Deep, narrow networks with and without residual connections and LayerNorm, for the lesson 5.5 widget.
// Each block is h -> relu(W norm(h) + b), added to h when residual connections are on (pre-norm, as in transformers).
// Training (SGD with momentum, mini-batches of 20) matches PyTorch in float64; see tests/fixtures/optim-norm-ref.json.
import { MOONS_TRAIN, type Row } from '@/lib/moons-data';
import { gaussian } from '@/lib/init-stats';
import { seeded } from '@/lib/stats';
import { shuffled } from '@/lib/optim-schedules';

export const WIDTH = 16;
export const DEPTHS = [4, 16, 32, 64];
export const STEPS = 300;
export const BATCH = 20;
export const LR = 0.03;
export const EVAL_EVERY = 5;
const EPS = 1e-5;

export type Arch = 'plain' | 'norm' | 'residual' | 'resnorm';
export const ARCHS: { id: Arch; label: string; residual: boolean; norm: boolean }[] = [
  { id: 'plain', label: 'Plain', residual: false, norm: false },
  { id: 'norm', label: 'LayerNorm only', residual: false, norm: true },
  { id: 'residual', label: 'Residual only', residual: true, norm: false },
  { id: 'resnorm', label: 'Residual + LayerNorm', residual: true, norm: true },
];

const scale = (r: Row) => [(r[0] - 5) / 2.5, (r[1] - 5) / 2.5];
const X = MOONS_TRAIN.map(scale);
const Y = MOONS_TRAIN.map((r) => r[2]);

export interface DeepParams {
  Win: Float64Array; // WIDTH x 2
  bin: Float64Array;
  W: Float64Array[]; // WIDTH x WIDTH per block
  b: Float64Array[];
  g: Float64Array[]; // LayerNorm gain
  be: Float64Array[]; // LayerNorm shift
  Wout: Float64Array; // 1 x WIDTH
  bout: Float64Array;
}

/** He initialisation from fixed seeds, so the browser and the PyTorch reference start from the same weights. */
export function initDeep(L: number): DeepParams {
  const H = WIDTH;
  return {
    Win: gaussian(21, H * 2).map((v) => v * Math.sqrt(2 / 2)),
    bin: new Float64Array(H),
    W: Array.from({ length: L }, (_, l) => gaussian(22 + l, H * H).map((v) => v * Math.sqrt(2 / H))),
    b: Array.from({ length: L }, () => new Float64Array(H)),
    g: Array.from({ length: L }, () => new Float64Array(H).fill(1)),
    be: Array.from({ length: L }, () => new Float64Array(H)),
    Wout: gaussian(521, H).map((v) => v * Math.sqrt(1 / H)),
    bout: new Float64Array(1),
  };
}

type Grads = DeepParams;
const zerosLike = (p: DeepParams): Grads => ({
  Win: new Float64Array(p.Win.length),
  bin: new Float64Array(p.bin.length),
  W: p.W.map((w) => new Float64Array(w.length)),
  b: p.b.map((w) => new Float64Array(w.length)),
  g: p.g.map((w) => new Float64Array(w.length)),
  be: p.be.map((w) => new Float64Array(w.length)),
  Wout: new Float64Array(p.Wout.length),
  bout: new Float64Array(1),
});

/** Mean binary cross-entropy over `rows`, with gradients for every parameter. */
export function deepLossAndGrad(p: DeepParams, rows: number[], arch: Arch, wantGrad = true) {
  const H = WIDTH;
  const L = p.W.length;
  const { residual, norm } = ARCHS.find((a) => a.id === arch)!;
  const gr = zerosLike(p);
  let loss = 0;
  const n = rows.length;
  for (const k of rows) {
    const x = X[k];
    // input layer
    const h0 = new Float64Array(H);
    for (let r = 0; r < H; r++) h0[r] = Math.max(0, p.bin[r] + p.Win[2 * r] * x[0] + p.Win[2 * r + 1] * x[1]);
    const hs = [h0]; // stream before each block, then the final output
    const xhats: Float64Array[] = [];
    const sds: number[] = [];
    const zs: Float64Array[] = []; // block input after (optional) LayerNorm
    const fs: Float64Array[] = []; // block output after ReLU
    for (let l = 0; l < L; l++) {
      const h = hs[l];
      let z = h;
      if (norm) {
        let m = 0;
        for (let c = 0; c < H; c++) m += h[c];
        m /= H;
        let v = 0;
        for (let c = 0; c < H; c++) v += (h[c] - m) ** 2;
        v /= H;
        const sd = Math.sqrt(v + EPS);
        const xh = new Float64Array(H);
        z = new Float64Array(H);
        for (let c = 0; c < H; c++) {
          xh[c] = (h[c] - m) / sd;
          z[c] = xh[c] * p.g[l][c] + p.be[l][c];
        }
        xhats.push(xh);
        sds.push(sd);
      }
      zs.push(z);
      const f = new Float64Array(H);
      const W = p.W[l];
      for (let r = 0; r < H; r++) {
        let s = p.b[l][r];
        for (let c = 0; c < H; c++) s += W[r * H + c] * z[c];
        f[r] = Math.max(0, s);
      }
      fs.push(f);
      if (residual) {
        const nh = new Float64Array(H);
        for (let c = 0; c < H; c++) nh[c] = h[c] + f[c];
        hs.push(nh);
      } else hs.push(f);
    }
    const hL = hs[L];
    let logit = p.bout[0];
    for (let c = 0; c < H; c++) logit += p.Wout[c] * hL[c];
    const y = Y[k];
    loss += Math.max(logit, 0) - logit * y + Math.log1p(Math.exp(-Math.abs(logit)));
    if (!wantGrad) continue;
    const dlogit = (1 / (1 + Math.exp(-logit)) - y) / n;
    gr.bout[0] += dlogit;
    let dh = new Float64Array(H);
    for (let c = 0; c < H; c++) {
      gr.Wout[c] += dlogit * hL[c];
      dh[c] = p.Wout[c] * dlogit;
    }
    for (let l = L - 1; l >= 0; l--) {
      const f = fs[l];
      const z = zs[l];
      const W = p.W[l];
      // through the ReLU and the linear layer of the block
      const ds = new Float64Array(H);
      for (let r = 0; r < H; r++) ds[r] = f[r] > 0 ? dh[r] : 0;
      const dz = new Float64Array(H);
      for (let r = 0; r < H; r++) {
        if (ds[r] === 0) continue;
        gr.b[l][r] += ds[r];
        for (let c = 0; c < H; c++) {
          gr.W[l][r * H + c] += ds[r] * z[c];
          dz[c] += W[r * H + c] * ds[r];
        }
      }
      // through LayerNorm
      let dhIn = dz;
      if (norm) {
        const xh = xhats[l];
        const sd = sds[l];
        const dxh = new Float64Array(H);
        let mean1 = 0;
        let mean2 = 0;
        for (let c = 0; c < H; c++) {
          gr.g[l][c] += dz[c] * xh[c];
          gr.be[l][c] += dz[c];
          dxh[c] = dz[c] * p.g[l][c];
          mean1 += dxh[c];
          mean2 += dxh[c] * xh[c];
        }
        mean1 /= H;
        mean2 /= H;
        dhIn = new Float64Array(H);
        for (let c = 0; c < H; c++) dhIn[c] = (dxh[c] - mean1 - xh[c] * mean2) / sd;
      }
      if (residual) {
        const nd = new Float64Array(H);
        for (let c = 0; c < H; c++) nd[c] = dh[c] + dhIn[c];
        dh = nd;
      } else dh = dhIn;
    }
    // input layer
    for (let r = 0; r < H; r++) {
      if (h0[r] <= 0) continue;
      gr.bin[r] += dh[r];
      gr.Win[2 * r] += dh[r] * x[0];
      gr.Win[2 * r + 1] += dh[r] * x[1];
    }
  }
  return { loss: loss / n, grads: gr };
}

const frob = (a: Float64Array) => Math.sqrt(a.reduce((s, v) => s + v * v, 0));

export interface DeepResult {
  /** Size (Frobenius norm) of the gradient of each block's weight matrix at the start, block 1 first. */
  gradNorms: number[];
  initialLoss: number;
  /** Training loss before training and after every EVAL_EVERY steps; NaN once it has exploded. */
  loss: number[];
  finalLoss: number;
  accuracy: number;
  diverged: boolean;
}

let orderCache: number[] | null = null;
function order(): number[] {
  if (!orderCache) {
    const r = seeded(9);
    const o: number[] = [];
    while (o.length < STEPS * BATCH) o.push(...shuffled(r, X.length));
    orderCache = o;
  }
  return orderCache;
}

const ALL = X.map((_, i) => i);

function flat(p: DeepParams): Float64Array[] {
  return [p.Win, p.bin, ...p.W, ...p.b, ...p.g, ...p.be, p.Wout, p.bout];
}

export interface DeepRun {
  /** Runs up to n more training steps (stops early once the loss is no longer a number). */
  advance(n: number): void;
  /** Steps taken so far. */
  readonly step: number;
  readonly done: boolean;
  /** Size of the gradient of each block's weights at the start (available immediately). */
  readonly gradNorms: number[];
  readonly initialLoss: number;
  /** Training losses measured so far. */
  readonly losses: number[];
  result(): DeepResult;
}

/** Starts a training run that can be advanced a few steps at a time, so the page stays responsive. */
export function startDeep(L: number, arch: Arch, steps = STEPS): DeepRun {
  const p = initDeep(L);
  const first = deepLossAndGrad(p, ALL, arch);
  const gradNorms = first.grads.W.map(frob);
  const { norm } = ARCHS.find((a) => a.id === arch)!;
  const params = flat(p);
  const bufs = params.map((a) => new Float64Array(a.length));
  // LayerNorm gains and shifts get no gradient when normalisation is off, so PyTorch's SGD skips them.
  const skip = new Set(norm ? [] : [...p.g, ...p.be]);
  const losses = [first.loss];
  const ord = order();
  let diverged = !Number.isFinite(first.loss);
  let t = 0;
  return {
    advance(n: number) {
      const end = Math.min(steps, t + n);
      for (; t < end && !diverged; t++) {
        const { grads } = deepLossAndGrad(p, ord.slice(t * BATCH, (t + 1) * BATCH), arch);
        const gs = flat(grads);
        params.forEach((a, k) => {
          if (skip.has(a)) return;
          const g = gs[k];
          const buf = bufs[k];
          for (let j = 0; j < a.length; j++) {
            buf[j] = t === 0 ? g[j] : 0.9 * buf[j] + g[j];
            a[j] -= LR * buf[j];
          }
        });
        if ((t + 1) % EVAL_EVERY === 0) {
          const l = deepLossAndGrad(p, ALL, arch, false).loss;
          losses.push(l);
          if (!Number.isFinite(l)) diverged = true;
        }
      }
      if (diverged) t = steps;
    },
    get step() {
      return t;
    },
    get done() {
      return t >= steps;
    },
    gradNorms,
    initialLoss: first.loss,
    get losses() {
      return [...losses];
    },
    result() {
      const loss = [...losses];
      if (diverged) while (loss.length < steps / EVAL_EVERY + 1) loss.push(NaN);
      const finalLoss = loss[loss.length - 1];
      let ok = 0;
      if (!diverged) {
        ALL.forEach((k) => {
          const { loss: l } = deepLossAndGrad(p, [k], arch, false);
          // loss < log 2 means the predicted probability of the true class is above 0.5
          if (l < Math.LN2) ok++;
        });
      }
      return { gradNorms, initialLoss: first.loss, loss, finalLoss, accuracy: ok / X.length, diverged };
    },
  };
}

export function trainDeep(L: number, arch: Arch, steps = STEPS): DeepResult {
  const run = startDeep(L, arch, steps);
  run.advance(steps);
  return run.result();
}
