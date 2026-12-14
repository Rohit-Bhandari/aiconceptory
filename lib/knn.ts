// k-nearest-neighbour classification for the lesson 3.3 widget.
import type { Row } from '@/lib/moons-data';

/**
 * Predict the class of (x1, x2) by a majority vote of its k nearest training points (Euclidean distance).
 * `stretch` multiplies the second feature before measuring distance, to show what unscaled features do.
 * A tied vote goes to class 0, as in scikit-learn.
 */
export function knnPredict(train: Row[], k: number, x1: number, x2: number, stretch = 1): number {
  const d = train.map((r, i) => [(r[0] - x1) ** 2 + ((r[1] - x2) * stretch) ** 2, i] as const);
  d.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  let ones = 0;
  const kk = Math.min(k, train.length);
  for (let j = 0; j < kk; j++) ones += train[d[j][1]][2];
  return ones > kk - ones ? 1 : 0;
}

export function knnAccuracy(train: Row[], rows: Row[], k: number, stretch = 1): number {
  let c = 0;
  for (const r of rows) if (knnPredict(train, k, r[0], r[1], stretch) === r[2]) c++;
  return c / rows.length;
}
