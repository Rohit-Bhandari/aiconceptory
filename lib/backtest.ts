// Time-series splits and simple forecasts for the lesson 4.5 widget.
// timeSeriesSplit mirrors scikit-learn's TimeSeriesSplit; values are checked in tests/fixtures/recsys-backtest-ref.json.
import { rng } from '@/lib/tree';

/** 126 days (18 weeks) of daily demand. Day 0 is a Monday. Made with NumPy: trend + weekly pattern + slow 35-day swing + noise. */
export const SERIES: number[] = [
  57.2, 58.2, 59.7, 59.4, 66.7, 70.9, 68.4, 62.4, 63.1, 63.0, 65.5, 66.5, 70.4, 68.2, 61.5, 61.3, 62.0, 61.2, 63.7, 66.3, 66.0,
  57.4, 58.0, 58.3, 57.6, 61.7, 67.2, 62.1, 54.8, 56.4, 59.8, 60.6, 64.7, 69.3, 68.1, 61.5, 62.8, 65.2, 64.9, 68.7, 74.2, 74.7,
  65.1, 65.9, 67.2, 69.7, 70.8, 76.3, 71.3, 66.4, 66.7, 64.3, 66.2, 69.0, 71.5, 70.4, 63.7, 62.1, 61.8, 62.0, 65.7, 69.1, 67.8,
  60.7, 62.7, 62.1, 63.2, 65.4, 74.0, 72.1, 66.9, 67.1, 67.8, 70.7, 73.2, 76.9, 76.3, 71.8, 71.6, 72.4, 72.6, 74.5, 80.1, 77.2,
  68.7, 69.7, 69.0, 70.4, 73.1, 74.8, 75.0, 64.9, 66.2, 65.5, 66.8, 69.3, 73.1, 71.5, 64.3, 65.4, 65.8, 68.6, 72.4, 77.9, 76.9,
  72.1, 71.7, 72.3, 76.3, 76.5, 83.3, 80.4, 74.6, 73.5, 77.1, 76.9, 78.4, 85.1, 82.3, 73.7, 73.3, 74.0, 74.2, 76.9, 80.6, 77.1,
];

export interface Fold {
  train: number[];
  test: number[];
}

const range = (a: number, b: number) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);

/** Same folds as scikit-learn's TimeSeriesSplit(n_splits, test_size, gap, max_train_size). */
export function timeSeriesSplit(n: number, folds: number, testSize: number, gap = 0, maxTrain?: number): Fold[] {
  return range(0, folds).map((f) => {
    const testStart = n - folds * testSize + f * testSize;
    const trainEnd = testStart - gap;
    const trainStart = maxTrain && maxTrain < trainEnd ? trainEnd - maxTrain : 0;
    return { train: range(trainStart, trainEnd), test: range(testStart, testStart + testSize) };
  });
}

/** Ordinary k-fold on shuffled rows: every day is a test day once, and training days sit on both sides of it. */
export function shuffledKFold(n: number, folds: number, seed: number): Fold[] {
  const r = rng(seed);
  const order = range(0, n);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const out: Fold[] = [];
  let start = 0;
  for (let f = 0; f < folds; f++) {
    const size = Math.floor(n / folds) + (f < n % folds ? 1 : 0);
    const test = order.slice(start, start + size).sort((a, b) => a - b);
    const set = new Set(test);
    out.push({ train: range(0, n).filter((i) => !set.has(i)), test });
    start += size;
  }
  return out;
}

export type ModelName = 'naive' | 'seasonal' | 'interp';

export const MODELS: { id: ModelName; label: string; rule: string }[] = [
  { id: 'naive', label: 'Last value', rule: 'the most recent training day before it' },
  { id: 'seasonal', label: 'Same day last week', rule: 'the same weekday in the most recent training week' },
  { id: 'interp', label: 'Fill in from neighbours', rule: 'a straight line between the nearest training days on each side' },
];

/** Forecast each test day using only training days. Each model is one simple rule. */
export function forecast(y: number[], model: ModelName, train: number[], test: number[]): number[] {
  const tr = [...train].sort((a, b) => a - b);
  const inTrain = new Set(tr);
  return test.map((s) => {
    let lastPast = -1;
    for (const t of tr) if (t < s) lastPast = t;
    const fallback = y[lastPast >= 0 ? lastPast : tr[0]];
    if (model === 'naive') return fallback;
    if (model === 'seasonal') {
      let k = s - 7;
      while (k >= 0 && !inTrain.has(k)) k -= 7;
      return k >= 0 ? y[k] : fallback;
    }
    // linear interpolation between neighbours, flat beyond the ends (like numpy.interp)
    let next = -1;
    for (const t of tr) if (t > s) { next = t; break; }
    if (lastPast < 0) return y[tr[0]];
    if (next < 0) return y[lastPast];
    const w = (s - lastPast) / (next - lastPast);
    return y[lastPast] + w * (y[next] - y[lastPast]);
  });
}

export function mae(actual: number[], pred: number[]): number {
  return actual.reduce((s, a, i) => s + Math.abs(a - pred[i]), 0) / actual.length;
}

export function foldMae(y: number[], model: ModelName, fold: Fold): number {
  return mae(fold.test.map((t) => y[t]), forecast(y, model, fold.train, fold.test));
}
