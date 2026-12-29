/** A complete tiny image generator: 36 training pictures, straight paths from noise to picture, and the best possible denoiser for them. */
export const N = 16;
export const AMP = 0.2;
export type Prompt = 'face' | 'house' | 'tree';
type Pic = { kind: Prompt; px: number[] };

export function noise(seed: number): number[] {
  let a = seed | 0;
  const r = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return Array.from({ length: N * N }, () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()));
}

const grid = (f: (x: number, y: number) => boolean) => Array.from({ length: N * N }, (_, i) => (f(i % N, Math.floor(i / N)) ? 1 : -1));

export const PICS: Pic[] = [];
for (const R of [5, 6]) for (const eye of [2, 3]) for (const mouth of [-1, 0, 1])
  PICS.push({ kind: 'face', px: grid((x, y) => {
    const m = Math.abs(x - 7.5);
    if (Math.hypot(x - 7.5, y - 7.5) > R + 0.7) return false;
    if ((y === 5 || y === 6) && Math.abs(m - eye + 0.5) < 0.6) return false;
    return !(m < 3 && y === 10 - (m > 2 ? mouth : 0));
  }) });
for (const w of [4, 6]) for (const h of [5, 7]) for (const door of [-1, 0, 1])
  PICS.push({ kind: 'house', px: grid((x, y) => {
    const m = Math.abs(x - 7.5), top = 14 - h;
    if (y > 14) return false;
    if (y >= top) return m < w && !(y >= 11 && Math.abs(x - 7.5 - door * (w === 4 ? 1.5 : 2.5)) < 1.1);
    return m <= w - (top - 1 - y) * 1.4 + 0.6 && top - y <= 5;
  }) });
for (const R of [3, 4]) for (const trunk of [3, 5]) for (const shift of [-2, 0, 2])
  PICS.push({ kind: 'tree', px: grid((x, y) => {
    const cx = 7.5 + shift, cy = 14 - trunk - R + 0.5;
    return Math.hypot(x - cx, y - cy) <= R + 0.3 || (Math.abs(x - cx) < 1.1 && cy < y && y <= 14);
  }) });

/** The average of the training pictures, each weighted by how well it explains the noisy picture x at time t. */
function denoise(x: number[], t: number, pics: Pic[]): number[] {
  const l = pics.map((p) => -p.px.reduce((s, b, k) => s + (x[k] - (1 - t) * AMP * b) ** 2, 0) / (2 * t * t));
  const max = Math.max(...l);
  const w = l.map((v) => Math.exp(v - max));
  const sum = w.reduce((s, v) => s + v, 0);
  return x.map((_, k) => (AMP * pics.reduce((s, p, i) => s + w[i] * p.px[k], 0)) / sum);
}

/** Walk from noise (t = 1) towards the picture (t = 0) in `steps` equal steps, and stop after `upto` of them. */
export function make(seed: number, prompt: Prompt, guidance: number, steps: number, upto = steps): number[] {
  let x = noise(seed);
  const own = PICS.filter((p) => p.kind === prompt);
  for (let s = 0; s < upto; s++) {
    const t = 1 - s / steps;
    const c = denoise(x, t, own);
    const u = guidance === 1 ? c : denoise(x, t, PICS);
    x = x.map((a, k) => a - (a - (u[k] + guidance * (c[k] - u[k]))) / t / steps);
  }
  return x;
}

/** What the model suspects underneath, seen from the point reached after `upto` steps. */
export function guess(seed: number, prompt: Prompt, guidance: number, steps: number, upto: number): number[] {
  const x = make(seed, prompt, guidance, steps, upto);
  if (upto === steps) return x;
  const t = 1 - upto / steps;
  const c = denoise(x, t, PICS.filter((p) => p.kind === prompt));
  const u = denoise(x, t, PICS);
  return u.map((v, k) => v + guidance * (c[k] - v));
}

/** Which training picture is closest, and how far away is it (0 = an exact copy)? */
export function nearest(x: number[]) {
  const d = PICS.map((p) => Math.sqrt(p.px.reduce((s, b, k) => s + (x[k] / AMP - b) ** 2, 0) / (N * N)));
  const i = d.indexOf(Math.min(...d));
  return { i, kind: PICS[i].kind, dist: d[i] };
}
