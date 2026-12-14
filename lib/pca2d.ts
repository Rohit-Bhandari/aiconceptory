// PCA for 2-D points: the covariance matrix, its eigenvectors, and the variance kept along any direction.

export type P = [number, number];

export function mean(X: P[]): P {
  return [X.reduce((s, p) => s + p[0], 0) / X.length, X.reduce((s, p) => s + p[1], 0) / X.length];
}

/** Sample covariance matrix [[sxx, sxy], [sxy, syy]] (divides by n − 1, like scikit-learn). */
export function covariance(X: P[]): [number, number, number] {
  const [mx, my] = mean(X);
  let sxx = 0;
  let sxy = 0;
  let syy = 0;
  for (const [x, y] of X) {
    sxx += (x - mx) ** 2;
    sxy += (x - mx) * (y - my);
    syy += (y - my) ** 2;
  }
  const n = X.length - 1;
  return [sxx / n, sxy / n, syy / n];
}

/** Variance of the points projected onto the unit direction at `angle` radians: uᵀ C u. */
export function varianceAlong(X: P[], angle: number): number {
  const [sxx, sxy, syy] = covariance(X);
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return c * c * sxx + 2 * c * s * sxy + s * s * syy;
}

/** Eigen-decomposition of the 2×2 covariance matrix, largest eigenvalue first.
 * The first eigenvector is PC1: the direction along which the projected points vary most. */
export function pca(X: P[]) {
  const [a, b, d] = covariance(X);
  const tr = a + d;
  const disc = Math.sqrt(((a - d) / 2) ** 2 + b * b);
  const l1 = tr / 2 + disc;
  const l2 = tr / 2 - disc;
  // PC1 angle: maximiser of varianceAlong, from tan(2θ) = 2b / (a − d).
  const angle = 0.5 * Math.atan2(2 * b, a - d);
  const pc1: P = [Math.cos(angle), Math.sin(angle)];
  const pc2: P = [-Math.sin(angle), Math.cos(angle)];
  return { mean: mean(X), values: [l1, l2] as [number, number], pc1, pc2, angle, ratio: [l1 / tr, l2 / tr] as [number, number] };
}

/** Each point projected onto the line through the mean at `angle`: its 1-D coordinate and its
 * reconstruction (the closest point on the line). */
export function project(X: P[], angle: number) {
  const [mx, my] = mean(X);
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return X.map(([x, y]) => {
    const t = (x - mx) * c + (y - my) * s;
    return { t, recon: [mx + t * c, my + t * s] as P };
  });
}
