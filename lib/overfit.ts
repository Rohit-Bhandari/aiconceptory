// Polynomial regression with an optional L2 (ridge) penalty, for lesson 2.3's overfitting widget.
// Features are powers of u = 2x − 1 (x in [0, 1]); the intercept is not penalised.
// Fitting solves the stacked least-squares problem [X; √λ·I'] w ≈ [y; 0] with Householder QR,
// which stays accurate at high degree where the normal equations would not.

/** 15 training points and 40 validation points: sin(2πx) plus Gaussian noise (σ = 0.25), seed 7. */
export const TRAIN_X = [0.0053, 0.2252, 0.2549, 0.2784, 0.3002, 0.303, 0.4451, 0.4679, 0.5045, 0.6251, 0.7757, 0.7971, 0.8212, 0.8736, 0.8972];
export const TRAIN_Y = [0.2069, 0.6518, 0.8851, 0.5088, 0.6283, 0.4846, 0.2795, -0.1168, 0.0392, -0.6683, -1.0337, -1.5858, -1.0362, -0.7256, -0.5735];
export const VAL_X = [
  0.0037, 0.0118, 0.0593, 0.0915, 0.0967, 0.1502, 0.1508, 0.1545, 0.1924, 0.2006, 0.215, 0.2396, 0.2475, 0.2676, 0.323, 0.3613, 0.3695,
  0.3794, 0.3876, 0.4025, 0.4403, 0.4969, 0.5078, 0.5098, 0.5411, 0.59, 0.5982, 0.6051, 0.638, 0.6397, 0.6765, 0.692, 0.7418, 0.8163,
  0.83, 0.8472, 0.8713, 0.8803, 0.9678, 0.9787,
];
export const VAL_Y = [
  -0.1752, 0.2358, -0.1344, 0.4279, 0.5466, 1.124, 0.9843, 0.7434, 0.8431, 0.8897, 1.3568, 0.8908, 0.924, 1.082, 0.8663, 0.7161, 0.4524,
  0.6842, 0.5379, 0.8665, 0.5296, 0.0136, 0.1183, -0.1464, 0.0074, -0.5371, -0.4327, -0.9359, -0.6758, -1.1914, -1.4039, -1.0105,
  -1.2236, -0.8734, -0.315, -1.0273, -0.8792, -0.6317, -0.0775, -0.1772,
];

export const MAX_DEGREE = 12;

export function features(x: number, degree: number): number[] {
  const u = 2 * x - 1;
  const row = [1];
  for (let j = 1; j <= degree; j++) row.push(row[j - 1] * u);
  return row;
}

/** Least squares min ‖A w − b‖ for a tall matrix A (m ≥ n, full column rank), by Householder QR. */
export function lstsq(A: number[][], b: number[]): number[] {
  const m = A.length;
  const n = A[0].length;
  const R = A.map((r) => r.slice());
  const y = b.slice();
  for (let k = 0; k < n; k++) {
    let norm = 0;
    for (let i = k; i < m; i++) norm += R[i][k] ** 2;
    norm = Math.sqrt(norm);
    if (norm === 0) continue;
    const alpha = R[k][k] > 0 ? -norm : norm;
    const v = new Array(m).fill(0);
    v[k] = R[k][k] - alpha;
    for (let i = k + 1; i < m; i++) v[i] = R[i][k];
    const vv = v.reduce((s, x) => s + x * x, 0);
    if (vv === 0) continue;
    for (let j = k; j < n; j++) {
      let dot = 0;
      for (let i = k; i < m; i++) dot += v[i] * R[i][j];
      const f = (2 * dot) / vv;
      for (let i = k; i < m; i++) R[i][j] -= f * v[i];
    }
    let dot = 0;
    for (let i = k; i < m; i++) dot += v[i] * y[i];
    const f = (2 * dot) / vv;
    for (let i = k; i < m; i++) y[i] -= f * v[i];
  }
  const w = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let s = y[i];
    for (let j = i + 1; j < n; j++) s -= R[i][j] * w[j];
    w[i] = s / R[i][i];
  }
  return w;
}

/** Fit a degree-d polynomial with ridge penalty λ on every coefficient except the intercept. */
export function fitPoly(xs: number[], ys: number[], degree: number, lambda = 0): number[] {
  const A = xs.map((x) => features(x, degree));
  const b = ys.slice();
  if (lambda > 0) {
    const s = Math.sqrt(lambda);
    for (let j = 1; j <= degree; j++) {
      const row = new Array(degree + 1).fill(0);
      row[j] = s;
      A.push(row);
      b.push(0);
    }
  }
  return lstsq(A, b);
}

export const predict = (w: number[], x: number) => features(x, w.length - 1).reduce((s, f, j) => s + f * w[j], 0);

export const mse = (w: number[], xs: number[], ys: number[]) =>
  xs.reduce((s, x, i) => s + (predict(w, x) - ys[i]) ** 2, 0) / xs.length;

/** Train and validation error for every degree 0..MAX_DEGREE at a given λ. */
export function errorCurve(lambda: number) {
  return Array.from({ length: MAX_DEGREE + 1 }, (_, d) => {
    const w = fitPoly(TRAIN_X, TRAIN_Y, d, lambda);
    return { degree: d, train: mse(w, TRAIN_X, TRAIN_Y), val: mse(w, VAL_X, VAL_Y) };
  });
}
