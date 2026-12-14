// Isolation forest (Liu, Ting and Zhou, 2008) for 2-D points. Unusual points are isolated by
// random axis-aligned cuts in fewer steps, so their average path length is short.

import { rng } from '@/lib/tree';

export type P = [number, number];

const EULER = 0.5772156649015329;

/** Average path length of an unsuccessful search in a binary search tree of n points:
 * the normaliser c(n) = 2 H(n − 1) − 2 (n − 1) / n, with H(i) ≈ ln(i) + γ. */
export function c(n: number): number {
  if (n > 2) return 2 * (Math.log(n - 1) + EULER) - (2 * (n - 1)) / n;
  return n === 2 ? 1 : 0;
}

type Node = { leaf: true; size: number } | { leaf: false; f: 0 | 1; split: number; left: Node; right: Node };

function grow(X: P[], depth: number, limit: number, rand: () => number): Node {
  if (depth >= limit || X.length <= 1) return { leaf: true, size: X.length };
  const usable = ([0, 1] as const).filter((f) => Math.min(...X.map((p) => p[f])) < Math.max(...X.map((p) => p[f])));
  if (usable.length === 0) return { leaf: true, size: X.length };
  const f = usable[Math.floor(rand() * usable.length)];
  const lo = Math.min(...X.map((p) => p[f]));
  const hi = Math.max(...X.map((p) => p[f]));
  const split = lo + rand() * (hi - lo);
  return {
    leaf: false,
    f,
    split,
    left: grow(X.filter((p) => p[f] < split), depth + 1, limit, rand),
    right: grow(X.filter((p) => p[f] >= split), depth + 1, limit, rand),
  };
}

function pathLength(node: Node, x: P, depth = 0): number {
  if (node.leaf) return depth + c(node.size);
  return pathLength(x[node.f] < node.split ? node.left : node.right, x, depth + 1);
}

/** Train `trees` isolation trees, each on a random subsample of `sampleSize` points, with depth
 * limited to ceil(log2(sampleSize)). Returns each point's anomaly score s = 2^(−E[h(x)] / c(ψ)):
 * close to 1 for anomalies, around 0.5 or below for ordinary points. */
export function isolationForest(X: P[], trees = 200, sampleSize = 256, seed = 1) {
  const rand = rng(seed);
  const psi = Math.min(sampleSize, X.length);
  const limit = Math.ceil(Math.log2(psi));
  const forest: Node[] = [];
  for (let t = 0; t < trees; t++) {
    const idx = X.map((_, i) => i);
    for (let i = idx.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [idx[i], idx[j]] = [idx[j], idx[i]];
    }
    forest.push(grow(idx.slice(0, psi).map((i) => X[i]), 0, limit, rand));
  }
  const meanPath = X.map((x) => forest.reduce((s, tr) => s + pathLength(tr, x), 0) / trees);
  return { meanPath, scores: meanPath.map((h) => 2 ** (-h / c(psi))) };
}

export type Cut = { f: 0 | 1; split: number; box: [number, number, number, number] };

/** One random isolation path for point i: keep cutting the box that contains it until it is
 * alone. Returns the cuts in order; their count is the path length for this tree. */
export function isolatePoint(X: P[], i: number, seed: number, bounds: [number, number, number, number]): Cut[] {
  const rand = rng(seed);
  const x = X[i];
  let pts = X;
  let box = [...bounds] as [number, number, number, number]; // x0, y0, x1, y1
  const cuts: Cut[] = [];
  while (pts.length > 1 && cuts.length < 50) {
    const usable = ([0, 1] as const).filter((f) => Math.min(...pts.map((p) => p[f])) < Math.max(...pts.map((p) => p[f])));
    if (usable.length === 0) break;
    const f = usable[Math.floor(rand() * usable.length)];
    const lo = Math.min(...pts.map((p) => p[f]));
    const hi = Math.max(...pts.map((p) => p[f]));
    const split = lo + rand() * (hi - lo);
    cuts.push({ f, split, box: [...box] as [number, number, number, number] });
    const goLeft = x[f] < split;
    pts = pts.filter((p) => (p[f] < split) === goLeft);
    if (f === 0) box = goLeft ? [box[0], box[1], split, box[3]] : [split, box[1], box[2], box[3]];
    else box = goLeft ? [box[0], box[1], box[2], split] : [box[0], split, box[2], box[3]];
  }
  return cuts;
}
