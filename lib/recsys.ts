// Matrix factorisation with alternating least squares (ALS) for the lesson 4.4 widget.
// Mirrors the NumPy reference in tests/fixtures/recsys-backtest-ref.json.

export const FILMS = ['Steel Storm', 'Turbo Chase', 'Rainy Letters', 'Summer Vows', 'Pet Detectives', 'Cold Case'];
export const FILM_GENRES = ['dark action', 'action comedy', 'romantic drama', 'romcom', 'family comedy', 'crime drama'];
export const USERS = ['Ana', 'Ben', 'Cara', 'Dev', 'Eli', 'Fay'];

export type CellKind = 'train' | 'test' | 'none';

/** Ratings from 1 to 5. Cells of kind 'none' were never rated, so their value is 0. */
export const RATINGS: number[][] = [
  [3, 2, 5, 3, 2, 4],
  [5, 3, 0, 0, 0, 5],
  [5, 5, 1, 2, 4, 2],
  [2, 3, 3, 4, 4, 2],
  [3, 5, 1, 3, 5, 1],
  [0, 3, 3, 5, 4, 1],
];

const T: CellKind = 'train';
const H: CellKind = 'test';
const N: CellKind = 'none';
/** train = rating the model learns from; test = rating held back to check the model; none = never rated. */
export const KIND: CellKind[][] = [
  [T, T, H, T, T, T],
  [H, T, N, N, N, T],
  [T, T, T, T, T, T],
  [T, T, H, H, T, T],
  [T, T, H, T, T, T],
  [N, T, T, T, T, H],
];

export const LAMBDAS = [0.03, 0.1, 0.3, 1, 3, 10];

export interface Factors {
  mu: number;
  P: number[][];
  Q: number[][];
  sweeps: number;
}

function cells(kind: CellKind) {
  const out: [number, number][] = [];
  KIND.forEach((row, u) => row.forEach((k, i) => k === kind && out.push([u, i])));
  return out;
}

export const TRAIN_CELLS = cells('train');
export const TEST_CELLS = cells('test');

/** Mean of the training ratings: the prediction for someone we know nothing about. */
export const MU = TRAIN_CELLS.reduce((s, [u, i]) => s + RATINGS[u][i], 0) / TRAIN_CELLS.length;

/** Small deterministic start: users 0.1·cos(1+u+2f), films 0.1·sin(1+i+3f). */
export function initFactors(k: number): Factors {
  const P = USERS.map((_, u) => Array.from({ length: k }, (_, f) => 0.1 * Math.cos(1 + u + 2 * f)));
  const Q = FILMS.map((_, i) => Array.from({ length: k }, (_, f) => 0.1 * Math.sin(1 + i + 3 * f)));
  return { mu: MU, P, Q, sweeps: 0 };
}

/** Solves A x = b for a small square system (Gaussian elimination with partial pivoting). */
export function solve(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((row, r) => [...row, b[r]]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    [M[c], M[p]] = [M[p], M[c]];
    for (let r = c + 1; r < n; r++) {
      const f = M[r][c] / M[c][c];
      for (let j = c; j <= n; j++) M[r][j] -= f * M[c][j];
    }
  }
  const x = new Array<number>(n).fill(0);
  for (let r = n - 1; r >= 0; r--) {
    let s = M[r][n];
    for (let j = r + 1; j < n; j++) s -= M[r][j] * x[j];
    x[r] = s / M[r][r];
  }
  return x;
}

/** Ridge solution for one row of factors given the other side's factors and the ratings it saw. */
function ridge(others: number[][], targets: number[], lam: number): number[] {
  const k = others[0].length;
  const A = Array.from({ length: k }, (_, a) =>
    Array.from({ length: k }, (_, b) => others.reduce((s, o) => s + o[a] * o[b], 0) + (a === b ? lam : 0)),
  );
  const rhs = Array.from({ length: k }, (_, a) => others.reduce((s, o, j) => s + o[a] * targets[j], 0));
  return solve(A, rhs);
}

/** One ALS sweep: refit every user's vector with films fixed, then every film's vector with users fixed. */
export function sweep(f: Factors, lam: number): Factors {
  const P = f.P.map((_, u) => {
    const idx = KIND[u].map((k, i) => (k === 'train' ? i : -1)).filter((i) => i >= 0);
    return ridge(idx.map((i) => f.Q[i]), idx.map((i) => RATINGS[u][i] - f.mu), lam);
  });
  const Q = f.Q.map((_, i) => {
    const idx = KIND.map((row, u) => (row[i] === 'train' ? u : -1)).filter((u) => u >= 0);
    return ridge(idx.map((u) => P[u]), idx.map((u) => RATINGS[u][i] - f.mu), lam);
  });
  return { mu: f.mu, P, Q, sweeps: f.sweeps + 1 };
}

export function train(k: number, lam: number, sweeps: number): Factors {
  let f = initFactors(k);
  for (let s = 0; s < sweeps; s++) f = sweep(f, lam);
  return f;
}

const dot = (a: number[], b: number[]) => a.reduce((s, v, j) => s + v * b[j], 0);

/** Predicted rating: the average rating plus the dot product of user and film vectors, kept within 1 to 5. */
export function predict(f: Factors, u: number, i: number): number {
  return Math.min(5, Math.max(1, f.mu + dot(f.P[u], f.Q[i])));
}

export function rmse(f: Factors, which: [number, number][]): number {
  return Math.sqrt(which.reduce((s, [u, i]) => s + (predict(f, u, i) - RATINGS[u][i]) ** 2, 0) / which.length);
}

/** Films the user has not rated (in training), best predicted first. */
export function recommend(f: Factors, u: number): { film: number; score: number }[] {
  return FILMS.map((_, i) => ({ film: i, score: predict(f, u, i) }))
    .filter(({ film }) => KIND[u][film] !== 'train')
    .sort((a, b) => b.score - a.score);
}
