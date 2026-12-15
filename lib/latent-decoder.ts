// The decoders of the LatentExplorer widget (lesson 6.5): a 2-number latent point goes through
// Linear -> ReLU -> Linear -> sigmoid and comes out as a 28 x 28 image.
// A small layer stores its weights as numbers (wf); the large one as little-endian int16 with one scale
// per output row (weight = int16 * scale), which changes the decoded pixels by less than 0.001.

import { fromBase64 } from './embed-search';

export interface StoredLayer {
  out: number;
  in: number;
  wf?: number[]; // row-major (out x in) weights, stored as numbers
  w16?: string; // or: base64 little-endian int16, row-major
  scale?: number[]; // one per output row, for w16
  b: number[];
}

export interface Layer {
  out: number;
  in: number;
  w: Float64Array;
  b: number[];
}

export function loadLayer(s: StoredLayer): Layer {
  const n = s.out * s.in;
  const w = new Float64Array(n);
  if (s.wf) {
    if (s.wf.length !== n) throw new Error(`expected ${n} weights, got ${s.wf.length}`);
    w.set(s.wf);
  } else if (s.w16 && s.scale) {
    const bytes = fromBase64(s.w16);
    if (bytes.length !== 2 * n) throw new Error(`expected ${n} int16 weights, got ${bytes.length / 2}`);
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.length);
    for (let r = 0; r < s.out; r++) {
      for (let c = 0; c < s.in; c++) w[r * s.in + c] = view.getInt16(2 * (r * s.in + c), true) * s.scale[r];
    }
  } else {
    throw new Error('layer has no weights');
  }
  return { out: s.out, in: s.in, w, b: s.b };
}

export function linear(layer: Layer, x: ArrayLike<number>): Float64Array {
  const y = new Float64Array(layer.out);
  for (let r = 0; r < layer.out; r++) {
    let s = layer.b[r];
    const row = r * layer.in;
    for (let c = 0; c < layer.in; c++) s += layer.w[row + c] * x[c];
    y[r] = s;
  }
  return y;
}

/** Decodes one latent point to pixel intensities between 0 and 1. */
export function decode(layers: [Layer, Layer], z: [number, number]): Float64Array {
  const h = linear(layers[0], z).map((v) => Math.max(0, v));
  return linear(layers[1], h).map((v) => 1 / (1 + Math.exp(-v)));
}

/** Pixel intensities 0-1 to 0-255 bytes for drawing. */
export function toBytes(p: ArrayLike<number>): Uint8Array {
  const out = new Uint8Array(p.length);
  for (let i = 0; i < p.length; i++) out[i] = Math.round(Math.min(1, Math.max(0, p[i])) * 255);
  return out;
}

/** Deterministic standard normal samples (mulberry32 + Box-Muller), so the samples shown are reproducible. */
export function normalSamples(n: number, seed: number): [number, number][] {
  let a = seed >>> 0;
  const rand = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const out: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const u = Math.max(rand(), 1e-12);
    const v = rand();
    const r = Math.sqrt(-2 * Math.log(u));
    out.push([r * Math.cos(2 * Math.PI * v), r * Math.sin(2 * Math.PI * v)]);
  }
  return out;
}
