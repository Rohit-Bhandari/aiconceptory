// k-means (Lloyd's algorithm) and DBSCAN for 2-D points, written to match scikit-learn.

export type P = [number, number];

const d2 = (a: P, b: P) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;

/** Assignment step: each point goes to its nearest centre (ties go to the lower index). */
export function assign(X: P[], centres: P[]): number[] {
  return X.map((x) => {
    let best = 0;
    for (let j = 1; j < centres.length; j++) if (d2(x, centres[j]) < d2(x, centres[best])) best = j;
    return best;
  });
}

/** Update step: each centre moves to the mean of its points. An empty cluster keeps its centre. */
export function update(X: P[], labels: number[], centres: P[]): P[] {
  return centres.map((c, j) => {
    const mine = X.filter((_, i) => labels[i] === j);
    if (mine.length === 0) return c;
    return [mine.reduce((s, p) => s + p[0], 0) / mine.length, mine.reduce((s, p) => s + p[1], 0) / mine.length];
  });
}

/** Within-cluster sum of squared distances: what k-means minimises (scikit-learn's inertia_). */
export function inertia(X: P[], labels: number[], centres: P[]): number {
  return X.reduce((s, x, i) => s + d2(x, centres[labels[i]]), 0);
}

/** Alternate the two steps until no point changes cluster. */
export function kmeans(X: P[], init: P[], maxIter = 300) {
  let centres = init.map((c) => [...c] as P);
  let labels = assign(X, centres);
  let iters = 0;
  for (; iters < maxIter; iters++) {
    centres = update(X, labels, centres);
    const next = assign(X, centres);
    const changed = next.some((l, i) => l !== labels[i]);
    labels = next;
    if (!changed) {
      iters++;
      break;
    }
  }
  return { centres, labels, inertia: inertia(X, labels, centres), iters };
}

/** k-means++ seeding: each new centre is drawn with probability proportional to its squared
 * distance from the nearest centre chosen so far, so starts tend to be spread out. */
export function kmeansPlusPlus(X: P[], k: number, rand: () => number): P[] {
  const centres: P[] = [X[Math.floor(rand() * X.length)]];
  while (centres.length < k) {
    const w = X.map((x) => Math.min(...centres.map((c) => d2(x, c))));
    let r = rand() * w.reduce((s, v) => s + v, 0);
    let i = 0;
    for (; i < X.length - 1; i++) {
      r -= w[i];
      if (r <= 0) break;
    }
    centres.push(X[i]);
  }
  return centres;
}

/** DBSCAN. A core point has at least minSamples points (itself included) within eps.
 * Clusters grow from core points in index order, as in scikit-learn; points reached by no
 * core point are noise (label -1). */
export function dbscan(X: P[], eps: number, minSamples: number) {
  const e2 = eps * eps;
  const neighbours = X.map((x) => X.map((_, j) => j).filter((j) => d2(x, X[j]) <= e2));
  const core = neighbours.map((nb) => nb.length >= minSamples);
  const labels = X.map(() => -1);
  let label = 0;
  for (let start = 0; start < X.length; start++) {
    if (labels[start] !== -1 || !core[start]) continue;
    const stack: number[] = [];
    let i = start;
    for (;;) {
      if (labels[i] === -1) {
        labels[i] = label;
        if (core[i]) for (const v of neighbours[i]) if (labels[v] === -1) stack.push(v);
      }
      if (stack.length === 0) break;
      i = stack.pop()!;
    }
    label++;
  }
  return { labels, core, clusters: label };
}
