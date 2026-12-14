// Cross-validation fold assignment for lesson 2.2, matching scikit-learn's KFold (no shuffle),
// TimeSeriesSplit and GroupKFold. Rows are assumed to be in time order.

/** 24 time-ordered rows (one per week), each belonging to one of six customers. */
export const SPLIT_CUSTOMERS = 'ABACBDAEBCAFBACDBAEBCADC'.split('');

export type Scheme = 'kfold' | 'time' | 'group';
export interface Fold {
  train: number[];
  test: number[];
}

const range = (a: number, b: number) => Array.from({ length: b - a }, (_, i) => a + i);

/** KFold(n_splits=k): consecutive blocks; the first n % k folds get one extra row. */
export function kfold(n: number, k: number): Fold[] {
  const folds: Fold[] = [];
  let start = 0;
  for (let i = 0; i < k; i++) {
    const size = Math.floor(n / k) + (i < n % k ? 1 : 0);
    const test = range(start, start + size);
    folds.push({ test, train: range(0, n).filter((j) => j < start || j >= start + size) });
    start += size;
  }
  return folds;
}

/** TimeSeriesSplit(n_splits=k): k test blocks of n // (k + 1) rows at the end; train is everything before. */
export function timeSeriesSplit(n: number, k: number): Fold[] {
  const size = Math.floor(n / (k + 1));
  const first = n - k * size;
  return range(0, k).map((i) => {
    const s = first + i * size;
    return { train: range(0, s), test: range(s, s + size) };
  });
}

/** GroupKFold(n_splits=k): biggest groups first, each to the fold with the fewest rows so far. */
export function groupKFold(groups: string[], k: number): Fold[] {
  const counts = new Map<string, number>();
  for (const g of groups) counts.set(g, (counts.get(g) ?? 0) + 1);
  const order = [...counts.entries()].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
  const load = new Array(k).fill(0);
  const foldOf = new Map<string, number>();
  for (const [g, c] of order) {
    let best = 0;
    for (let i = 1; i < k; i++) if (load[i] < load[best]) best = i;
    load[best] += c;
    foldOf.set(g, best);
  }
  return range(0, k).map((i) => {
    const test = groups.flatMap((g, j) => (foldOf.get(g) === i ? [j] : []));
    return { test, train: groups.flatMap((g, j) => (foldOf.get(g) === i ? [] : [j])) };
  });
}

export function makeFolds(scheme: Scheme, k: number, groups = SPLIT_CUSTOMERS): Fold[] {
  if (scheme === 'time') return timeSeriesSplit(groups.length, k);
  if (scheme === 'group') return groupKFold(groups, k);
  return kfold(groups.length, k);
}

/**
 * What a fold lets slip through. `future`: test rows that come before the last training row, so the
 * model was trained on data from after them. `shared`: customers with rows on both sides.
 */
export function foldLeaks(fold: Fold, groups = SPLIT_CUSTOMERS) {
  const lastTrain = fold.train.length ? Math.max(...fold.train) : -1;
  const future = fold.test.filter((t) => t < lastTrain).length;
  const trainCustomers = new Set(fold.train.map((i) => groups[i]));
  const shared = new Set(fold.test.map((i) => groups[i]).filter((g) => trainCustomers.has(g))).size;
  return { future, shared };
}
