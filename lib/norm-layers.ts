// BatchNorm, LayerNorm and RMSNorm on a small batch, for the lesson 5.5 widget.
// Matches torch.nn.BatchNorm1d (training mode), LayerNorm and RMSNorm with eps 1e-5 and no learned scale or shift.

export type NormKind = 'batch' | 'layer' | 'rms';
export const NORM_EPS = 1e-5;

export const NORMS: { id: NormKind; label: string; over: string }[] = [
  { id: 'batch', label: 'BatchNorm', over: 'each feature (column), across the examples in the batch' },
  { id: 'layer', label: 'LayerNorm', over: 'each example (row), across its features' },
  { id: 'rms', label: 'RMSNorm', over: 'each example (row): divide by its root mean square, no mean subtracted' },
];

export const FEATURES = ['age', 'income', 'visits', 'basket', 'rating', 'days'];

/** Two batches of four examples that share example 1; the features have very different scales. */
export const BATCHES: Record<'A' | 'B', number[][]> = {
  A: [
    [34, 52, 3, 41, 4.2, 12],
    [51, 88, 9, 120, 3.1, 2],
    [23, 31, 1, 15, 4.8, 30],
    [45, 70, 6, 76, 3.9, 7],
  ],
  B: [
    [34, 52, 3, 41, 4.2, 12],
    [62, 140, 14, 210, 2.5, 1],
    [58, 115, 12, 180, 2.9, 3],
    [66, 160, 15, 250, 2.2, 1],
  ],
};

const mean = (a: number[]) => a.reduce((s, v) => s + v, 0) / a.length;

/** Normalises X (examples x features). BatchNorm uses the biased batch variance, as in training mode. */
export function normalise(X: number[][], kind: NormKind, eps = NORM_EPS): number[][] {
  if (kind === 'batch') {
    const cols = X[0].map((_, j) => X.map((r) => r[j]));
    const stats = cols.map((c) => {
      const m = mean(c);
      return { m, v: mean(c.map((v) => (v - m) ** 2)) };
    });
    return X.map((r) => r.map((v, j) => (v - stats[j].m) / Math.sqrt(stats[j].v + eps)));
  }
  return X.map((r) => {
    if (kind === 'rms') {
      const ms = mean(r.map((v) => v * v));
      return r.map((v) => v / Math.sqrt(ms + eps));
    }
    const m = mean(r);
    const v = mean(r.map((x) => (x - m) ** 2));
    return r.map((x) => (x - m) / Math.sqrt(v + eps));
  });
}
