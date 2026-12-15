// Gradient flow through time for the RnnGradients widget (lesson 6.2).
// For a sequence x_1..x_T, the output is the sum of the last hidden state, and we measure
// how strongly that output depends on each input: the norm of d(sum h_T) / d x_t.
// Matches PyTorch's nn.RNN (tanh) and nn.LSTM (gate order i, f, g, o) with the same weights.

import { LSTM_B, LSTM_WHH, LSTM_WIH, RNN_B, RNN_Q, RNN_WIH, X } from './rnn-grad-data';

export const HIDDEN = 16;
export const STEPS = X.length;

function matVec(m: number[][], v: number[]): number[] {
  return m.map((row) => row.reduce((s, w, j) => s + w * v[j], 0));
}

function matTVec(m: number[][], v: number[]): number[] {
  const out = new Array(m[0].length).fill(0);
  for (let i = 0; i < m.length; i++) for (let j = 0; j < m[0].length; j++) out[j] += m[i][j] * v[i];
  return out;
}

const norm = (v: number[]) => Math.sqrt(v.reduce((s, x) => s + x * x, 0));
const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));

/** Gradient norms for a tanh RNN whose recurrent matrix is `scale` times a fixed orthogonal matrix. */
export function rnnGrad(scale: number, T: number): number[] {
  const whh = RNN_Q.map((r) => r.map((w) => w * scale));
  const b = RNN_B[0];
  const hs: number[][] = [new Array(HIDDEN).fill(0)];
  for (let t = 0; t < T; t++) {
    const a = matVec(RNN_WIH, X[t]);
    const r = matVec(whh, hs[t]);
    hs.push(a.map((v, i) => Math.tanh(v + r[i] + b[i])));
  }
  const grads = new Array(T).fill(0);
  let dh = new Array(HIDDEN).fill(1);
  for (let t = T - 1; t >= 0; t--) {
    const h = hs[t + 1];
    const da = dh.map((g, i) => g * (1 - h[i] * h[i]));
    grads[t] = norm(matTVec(RNN_WIH, da));
    dh = matTVec(whh, da);
  }
  return grads;
}

/** Gradient norms for an LSTM with all forget-gate biases set to `forgetBias`. */
export function lstmGrad(forgetBias: number, T: number): number[] {
  const H = HIDDEN;
  const b = LSTM_B[0].slice();
  for (let i = H; i < 2 * H; i++) b[i] = forgetBias;
  const cache: { i: number[]; f: number[]; g: number[]; o: number[]; c: number[]; cPrev: number[] }[] = [];
  let h = new Array(H).fill(0);
  let c = new Array(H).fill(0);
  for (let t = 0; t < T; t++) {
    const a1 = matVec(LSTM_WIH, X[t]);
    const a2 = matVec(LSTM_WHH, h);
    const z = a1.map((v, k) => v + a2[k] + b[k]);
    const ig = z.slice(0, H).map(sigmoid);
    const fg = z.slice(H, 2 * H).map(sigmoid);
    const gg = z.slice(2 * H, 3 * H).map(Math.tanh);
    const og = z.slice(3 * H).map(sigmoid);
    const cNew = c.map((cp, k) => fg[k] * cp + ig[k] * gg[k]);
    cache.push({ i: ig, f: fg, g: gg, o: og, c: cNew, cPrev: c });
    h = cNew.map((v, k) => og[k] * Math.tanh(v));
    c = cNew;
  }
  const grads = new Array(T).fill(0);
  let dh = new Array(H).fill(1);
  let dc = new Array(H).fill(0);
  for (let t = T - 1; t >= 0; t--) {
    const { i, f, g, o, c: ct, cPrev } = cache[t];
    const tc = ct.map(Math.tanh);
    const dcTot = dc.map((v, k) => v + dh[k] * o[k] * (1 - tc[k] * tc[k]));
    const da = [
      ...i.map((v, k) => dcTot[k] * g[k] * v * (1 - v)),
      ...f.map((v, k) => dcTot[k] * cPrev[k] * v * (1 - v)),
      ...g.map((v, k) => dcTot[k] * i[k] * (1 - v * v)),
      ...o.map((v, k) => dh[k] * tc[k] * v * (1 - v)),
    ];
    grads[t] = norm(matTVec(LSTM_WIH, da));
    dh = matTVec(LSTM_WHH, da);
    dc = dcTot.map((v, k) => v * f[k]);
  }
  return grads;
}

/** Average forget-gate value over all units and steps: how much of the cell state survives each step. */
export function meanForget(forgetBias: number, T: number): number {
  const H = HIDDEN;
  const b = LSTM_B[0].slice();
  for (let i = H; i < 2 * H; i++) b[i] = forgetBias;
  let h = new Array(H).fill(0);
  let c = new Array(H).fill(0);
  let total = 0;
  for (let t = 0; t < T; t++) {
    const a1 = matVec(LSTM_WIH, X[t]);
    const a2 = matVec(LSTM_WHH, h);
    const z = a1.map((v, k) => v + a2[k] + b[k]);
    const ig = z.slice(0, H).map(sigmoid);
    const fg = z.slice(H, 2 * H).map(sigmoid);
    const gg = z.slice(2 * H, 3 * H).map(Math.tanh);
    const og = z.slice(3 * H).map(sigmoid);
    c = c.map((cp, k) => fg[k] * cp + ig[k] * gg[k]);
    h = c.map((v, k) => og[k] * Math.tanh(v));
    total += fg.reduce((s, v) => s + v, 0) / H;
  }
  return total / T;
}
