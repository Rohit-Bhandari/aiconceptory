// A small CART decision tree and random forest for two features and two classes (lesson 3.4 widget).
// Splits minimise weighted Gini impurity, with thresholds halfway between neighbouring values, as in scikit-learn.
import type { Row } from '@/lib/moons-data';

export type TreeNode =
  | { leaf: true; p1: number; n: number }
  | { leaf: false; feature: 0 | 1; threshold: number; left: TreeNode; right: TreeNode; n: number };

/** Gini impurity of a node with total weight w and class-1 weight w1: 1 - p0² - p1². */
export function gini(w: number, w1: number): number {
  if (w <= 0) return 0;
  const p = w1 / w;
  return 1 - p * p - (1 - p) * (1 - p);
}

export interface Split {
  feature: 0 | 1;
  threshold: number;
  /** Weighted average Gini of the two children. */
  impurity: number;
}

/** Best split of the given rows (with per-row weights) over the candidate features, or null if none exists. */
export function bestSplit(rows: Row[], weights: number[], features: (0 | 1)[]): Split | null {
  let best: Split | null = null;
  for (const f of features) {
    const order = rows.map((_, i) => i).sort((a, b) => rows[a][f] - rows[b][f]);
    let wTot = 0;
    let w1Tot = 0;
    for (const i of order) {
      wTot += weights[i];
      w1Tot += weights[i] * rows[i][2];
    }
    let wl = 0;
    let w1l = 0;
    for (let j = 1; j < order.length; j++) {
      const prev = order[j - 1];
      wl += weights[prev];
      w1l += weights[prev] * rows[prev][2];
      const a = rows[prev][f];
      const b = rows[order[j]][f];
      if (b <= a + 1e-7) continue;
      const wr = wTot - wl;
      const imp = (wl * gini(wl, w1l) + wr * gini(wr, w1Tot - w1l)) / wTot;
      if (!best || imp < best.impurity - 1e-12) best = { feature: f, threshold: (a + b) / 2, impurity: imp };
    }
  }
  return best;
}

/** A seeded random number generator (mulberry32), so the forest is the same on every page load. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface GrowOptions {
  maxDepth: number;
  /** For a forest: try one random feature per split (the square root of 2 features, rounded down). */
  random?: () => number;
}

/** Grow a tree until leaves are pure, cannot be split, or reach maxDepth. */
export function growTree(rows: Row[], weights: number[] = rows.map(() => 1), opts: GrowOptions, depth = 0): TreeNode {
  const w = weights.reduce((s, x) => s + x, 0);
  const w1 = rows.reduce((s, r, i) => s + weights[i] * r[2], 0);
  const p1 = w > 0 ? w1 / w : 0;
  if (depth >= opts.maxDepth || gini(w, w1) <= 1e-12 || rows.length < 2) return { leaf: true, p1, n: rows.length };

  let split: Split | null = null;
  if (opts.random) {
    // Try one randomly chosen feature; if it cannot be split, fall back to the other (as scikit-learn does).
    const first: 0 | 1 = opts.random() < 0.5 ? 0 : 1;
    split = bestSplit(rows, weights, [first]) ?? bestSplit(rows, weights, [first === 0 ? 1 : 0]);
  } else {
    split = bestSplit(rows, weights, [0, 1]);
  }
  if (!split) return { leaf: true, p1, n: rows.length };

  const li: number[] = [];
  const ri: number[] = [];
  rows.forEach((r, i) => (r[split!.feature] <= split!.threshold ? li : ri).push(i));
  return {
    leaf: false,
    feature: split.feature,
    threshold: split.threshold,
    n: rows.length,
    left: growTree(li.map((i) => rows[i]), li.map((i) => weights[i]), opts, depth + 1),
    right: growTree(ri.map((i) => rows[i]), ri.map((i) => weights[i]), opts, depth + 1),
  };
}

export function treeProba(t: TreeNode, x1: number, x2: number): number {
  let node = t;
  while (!node.leaf) node = (node.feature === 0 ? x1 : x2) <= node.threshold ? node.left : node.right;
  return node.p1;
}

export function countLeaves(t: TreeNode): number {
  return t.leaf ? 1 : countLeaves(t.left) + countLeaves(t.right);
}

/** Bagging with random feature choice: each tree sees a bootstrap sample (drawn with replacement). */
export function growForest(rows: Row[], nTrees: number, maxDepth: number, seed = 1): TreeNode[] {
  const r = rng(seed);
  const trees: TreeNode[] = [];
  for (let t = 0; t < nTrees; t++) {
    const counts = rows.map(() => 0);
    for (let i = 0; i < rows.length; i++) counts[Math.floor(r() * rows.length)]++;
    const keep = rows.map((_, i) => i).filter((i) => counts[i] > 0);
    trees.push(growTree(keep.map((i) => rows[i]), keep.map((i) => counts[i]), { maxDepth, random: r }));
  }
  return trees;
}

export const forestProba = (trees: TreeNode[], x1: number, x2: number) =>
  trees.reduce((s, t) => s + treeProba(t, x1, x2), 0) / trees.length;

/** Class 1 only when its probability is above one half; a tie goes to class 0, as in scikit-learn. */
export function accuracy(proba: (x1: number, x2: number) => number, rows: Row[]): number {
  let c = 0;
  for (const r of rows) if ((proba(r[0], r[1]) > 0.5 ? 1 : 0) === r[2]) c++;
  return c / rows.length;
}
