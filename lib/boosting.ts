// Gradient boosting for 1-D regression with squared error, as in scikit-learn's
// GradientBoostingRegressor: start from the mean, then each round fits a small
// regression tree to the residuals and adds learningRate × its prediction.

export type Point = [number, number];

export type RegTree =
  | { leaf: true; value: number }
  | { leaf: false; threshold: number; left: RegTree; right: RegTree };

// Best single split of (x, r) by squared error. Thresholds are midpoints between
// neighbouring distinct x values. Returns null when no split reduces the error.
export function bestSplit(xs: number[], rs: number[]): { threshold: number; gain: number } | null {
  const n = xs.length;
  if (n < 2) return null;
  const order = xs.map((_, i) => i).sort((a, b) => xs[a] - xs[b]);
  let total = 0;
  for (const r of rs) total += r;
  let leftSum = 0;
  let best: { threshold: number; gain: number } | null = null;
  for (let k = 0; k < n - 1; k++) {
    leftSum += rs[order[k]];
    const xa = xs[order[k]];
    const xb = xs[order[k + 1]];
    if (xb <= xa) continue;
    const nl = k + 1;
    const nr = n - nl;
    const ml = leftSum / nl;
    const mr = (total - leftSum) / nr;
    // Reduction in the sum of squared errors from splitting here.
    const gain = ((nl * nr) / n) * (ml - mr) ** 2;
    if (gain > 1e-12 && (best === null || gain > best.gain)) best = { threshold: (xa + xb) / 2, gain };
  }
  return best;
}

export function fitTree(xs: number[], rs: number[], maxDepth: number): RegTree {
  const mean = rs.reduce((s, r) => s + r, 0) / rs.length;
  if (maxDepth === 0) return { leaf: true, value: mean };
  const split = bestSplit(xs, rs);
  if (!split) return { leaf: true, value: mean };
  const li: number[] = [];
  const ri: number[] = [];
  xs.forEach((x, i) => (x <= split.threshold ? li : ri).push(i));
  return {
    leaf: false,
    threshold: split.threshold,
    left: fitTree(li.map((i) => xs[i]), li.map((i) => rs[i]), maxDepth - 1),
    right: fitTree(ri.map((i) => xs[i]), ri.map((i) => rs[i]), maxDepth - 1),
  };
}

export function treePredict(t: RegTree, x: number): number {
  while (!t.leaf) t = x <= t.threshold ? t.left : t.right;
  return t.value;
}

export type Booster = { init: number; learningRate: number; trees: RegTree[] };

// Fit `rounds` trees. Each tree is fitted to the residuals y − F(x) of the model so far.
export function fitBooster(train: Point[], rounds: number, learningRate: number, maxDepth: number): Booster {
  const xs = train.map((p) => p[0]);
  const ys = train.map((p) => p[1]);
  const init = ys.reduce((s, y) => s + y, 0) / ys.length;
  const f = ys.map(() => init);
  const trees: RegTree[] = [];
  for (let m = 0; m < rounds; m++) {
    const residuals = ys.map((y, i) => y - f[i]);
    const tree = fitTree(xs, residuals, maxDepth);
    trees.push(tree);
    for (let i = 0; i < xs.length; i++) f[i] += learningRate * treePredict(tree, xs[i]);
  }
  return { init, learningRate, trees };
}

// Prediction using only the first `rounds` trees (all of them by default).
export function boosterPredict(b: Booster, x: number, rounds = b.trees.length): number {
  let f = b.init;
  for (let m = 0; m < rounds; m++) f += b.learningRate * treePredict(b.trees[m], x);
  return f;
}

// Mean squared error after 0, 1, …, trees.length rounds.
export function mseByRound(b: Booster, data: Point[]): number[] {
  const f = data.map(() => b.init);
  const out: number[] = [];
  const mse = () => data.reduce((s, [, y], i) => s + (y - f[i]) ** 2, 0) / data.length;
  out.push(mse());
  for (const t of b.trees) {
    data.forEach(([x], i) => (f[i] += b.learningRate * treePredict(t, x)));
    out.push(mse());
  }
  return out;
}
