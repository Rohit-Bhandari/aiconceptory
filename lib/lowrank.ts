// Rank-k approximations of an image from its SVD, for the low-rank explorer in lesson 1.2.
// The data file holds the image, all its singular values, and the first k_max columns of U
// and rows of Vᵀ, computed with NumPy by scripts that live outside the repo.

export interface SvdImage {
  size: number;
  pixels: number[];
  s: number[];
  /** U[:, :k_max], row by row. */
  u: number[];
  /** Vᵀ[:k_max, :], row by row. */
  vt: number[];
  k_max: number;
}

/** The best rank-k approximation: the sum of the first k pieces σᵢ uᵢ vᵢᵀ. */
export function reconstruct(img: SvdImage, k: number): Float64Array {
  const n = img.size;
  const kk = Math.max(0, Math.min(k, img.k_max));
  const out = new Float64Array(n * n);
  for (let i = 0; i < kk; i++) {
    const s = img.s[i];
    for (let r = 0; r < n; r++) {
      const ur = img.u[r * img.k_max + i] * s;
      if (ur === 0) continue;
      const row = r * n;
      const vRow = i * n;
      for (let c = 0; c < n; c++) out[row + c] += ur * img.vt[vRow + c];
    }
  }
  return out;
}

/** Relative error ‖A − A_k‖ / ‖A‖, which the singular values give directly (Eckart–Young). */
export function relativeError(s: number[], k: number): number {
  const total = s.reduce((acc, v) => acc + v * v, 0);
  const tail = s.slice(k).reduce((acc, v) => acc + v * v, 0);
  return total === 0 ? 0 : Math.sqrt(tail / total);
}

/** Numbers stored for a rank-k approximation of an m × n matrix: k columns of U, k rows of Vᵀ, k singular values. */
export const storedNumbers = (k: number, m: number, n: number) => k * (m + n + 1);

/** Count of singular values above a small tolerance: the numerical rank. */
export function numericalRank(s: number[], tol = 1e-6): number {
  const max = s[0] ?? 0;
  return s.filter((v) => v > tol * Math.max(max, 1)).length;
}
