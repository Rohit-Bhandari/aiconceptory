// Activation and gradient statistics through a 10-layer network, for the lesson 5.3 widget.
// Random numbers come from mulberry32 + Box-Muller; tests/fixtures/nn-basics-ref.json holds a NumPy re-implementation.
import { rng } from '@/lib/tree';

export const BATCH = 200;
export const WIDTH = 100;
export const LAYERS = 10;

export type Scheme = 'small' | 'one' | 'xavier' | 'he';
export type Activation = 'tanh' | 'relu' | 'sigmoid' | 'linear';

export const SCHEMES: { id: Scheme; label: string; std: number; formula: string }[] = [
  { id: 'small', label: 'Tiny (0.01)', std: 0.01, formula: 'std 0.01' },
  { id: 'one', label: 'Standard normal (1)', std: 1, formula: 'std 1' },
  { id: 'xavier', label: 'Xavier / Glorot', std: Math.sqrt(2 / (WIDTH + WIDTH)), formula: 'std √(2 / (fan_in + fan_out)) = 0.1' },
  { id: 'he', label: 'He / Kaiming', std: Math.sqrt(2 / WIDTH), formula: 'std √(2 / fan_in) ≈ 0.141' },
];

export const ACTIVATIONS: Activation[] = ['tanh', 'relu', 'sigmoid', 'linear'];

/** Standard normal samples: Box-Muller on mulberry32 uniforms (one sample per pair). */
export function gaussian(seed: number, n: number): Float64Array {
  const r = rng(seed);
  const out = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const u1 = 1 - r();
    const u2 = r();
    out[i] = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  }
  return out;
}

let cache: { X: Float64Array; Ws: Float64Array[]; G: Float64Array } | null = null;
function base() {
  if (!cache) {
    cache = {
      X: gaussian(1, BATCH * WIDTH),
      Ws: Array.from({ length: LAYERS }, (_, l) => gaussian(100 + l, WIDTH * WIDTH)),
      G: gaussian(999, BATCH * WIDTH),
    };
  }
  return cache;
}

const f = (a: Activation, z: number) => (a === 'tanh' ? Math.tanh(z) : a === 'relu' ? (z > 0 ? z : 0) : a === 'sigmoid' ? 1 / (1 + Math.exp(-z)) : z);
const df = (a: Activation, z: number, h: number) => (a === 'tanh' ? 1 - h * h : a === 'relu' ? (z > 0 ? 1 : 0) : a === 'sigmoid' ? h * (1 - h) : 1);

function stats(a: Float64Array) {
  let s = 0;
  for (const v of a) s += v;
  const mean = s / a.length;
  let q = 0;
  for (const v of a) q += (v - mean) ** 2;
  return { mean, std: Math.sqrt(q / a.length) };
}

/** C = A (n x k) times B (k x m), row-major. */
function matmul(A: Float64Array, B: Float64Array, n: number, k: number, m: number, scale = 1) {
  const C = new Float64Array(n * m);
  for (let i = 0; i < n; i++)
    for (let p = 0; p < k; p++) {
      const a = A[i * k + p] * scale;
      if (a === 0) continue;
      for (let j = 0; j < m; j++) C[i * m + j] += a * B[p * m + j];
    }
  return C;
}

export interface LayerStats {
  actStd: number[];
  actMean: number[];
  saturated: number[]; // share of outputs with |h| > 0.99
  zero: number[]; // share of outputs exactly 0
  gradStd: number[]; // std of the gradient flowing into each layer's input
  wgradStd: number[]; // std of each weight matrix's gradient
  hist: number[][]; // per layer: 20-bin histogram of outputs over a fixed range
  histRange: [number, number];
}

/**
 * Forward a batch of 200 standard-normal inputs through 10 square layers (no biases), then backpropagate a
 * random upstream gradient. Weights are standard normal times the scheme's std.
 */
export function layerStats(scheme: Scheme, act: Activation): LayerStats {
  const { X, Ws, G } = base();
  const s = SCHEMES.find((x) => x.id === scheme)!.std;
  const pre: Float64Array[] = [];
  const post: Float64Array[] = [];
  let H = X;
  for (let l = 0; l < LAYERS; l++) {
    const Z = matmul(H, Ws[l], BATCH, WIDTH, WIDTH, s);
    const Hn = Z.map((z) => f(act, z));
    pre.push(Z);
    post.push(Hn);
    H = Hn;
  }
  const gradStd = new Array<number>(LAYERS);
  const wgradStd = new Array<number>(LAYERS);
  let g = G;
  for (let l = LAYERS - 1; l >= 0; l--) {
    const dZ = g.map((v, i) => v * df(act, pre[l][i], post[l][i]));
    const Hin = l === 0 ? X : post[l - 1];
    // weight gradient Hin^T dZ
    const HinT = new Float64Array(WIDTH * BATCH);
    for (let i = 0; i < BATCH; i++) for (let j = 0; j < WIDTH; j++) HinT[j * BATCH + i] = Hin[i * WIDTH + j];
    wgradStd[l] = stats(matmul(HinT, dZ, WIDTH, BATCH, WIDTH)).std;
    // gradient into this layer's input: dZ W^T (W scaled by s)
    const WT = new Float64Array(WIDTH * WIDTH);
    for (let i = 0; i < WIDTH; i++) for (let j = 0; j < WIDTH; j++) WT[j * WIDTH + i] = Ws[l][i * WIDTH + j];
    g = matmul(dZ, WT, BATCH, WIDTH, WIDTH, s);
    gradStd[l] = stats(g).std;
  }
  const histRange: [number, number] = act === 'sigmoid' ? [0, 1] : act === 'relu' ? [0, 3] : [-1, 1];
  const hist = post.map((h) => {
    const bins = new Array(20).fill(0);
    const [lo, hi] = histRange;
    for (const v of h) bins[Math.min(19, Math.max(0, Math.floor(((v - lo) / (hi - lo)) * 20)))]++;
    return bins.map((c) => c / h.length);
  });
  return {
    actStd: post.map((h) => stats(h).std),
    actMean: post.map((h) => stats(h).mean),
    saturated: post.map((h) => h.filter((v) => Math.abs(v) > 0.99).length / h.length),
    zero: post.map((h) => h.filter((v) => v === 0).length / h.length),
    gradStd,
    wgradStd,
    hist,
    histRange,
  };
}
