// Eigenvalues, eigenvectors and the SVD of 2x2 matrices, for the explorer in lesson 1.2.
// Matrices are stored row by row, as in lib/linalg2d.ts.

import { apply, det, norm, type Mat2, type Vec2 } from './linalg2d';

const EPS = 1e-9;

export type Eigen =
  | {
      kind: 'real';
      /** Largest first. */
      values: [number, number];
      /** Unit eigenvectors, one per value. null when every vector is an eigenvector (M is a multiple of I). */
      vectors: [Vec2, Vec2] | null;
    }
  | { kind: 'complex'; re: number; im: number };

const unit = (v: Vec2): Vec2 => {
  const n = norm(v);
  return [v[0] / n, v[1] / n];
};

/** A unit vector v with (M - λI) v = 0. */
function eigenvectorFor(m: Mat2, lambda: number): Vec2 | null {
  const r1: Vec2 = [m[0][0] - lambda, m[0][1]];
  const r2: Vec2 = [m[1][0], m[1][1] - lambda];
  // v must be at right angles to both rows; use the longer row for accuracy.
  const r = norm(r1) >= norm(r2) ? r1 : r2;
  if (norm(r) < EPS) return null;
  return unit([-r[1], r[0]]);
}

export function eig2(m: Mat2): Eigen {
  const half = (m[0][0] + m[1][1]) / 2;
  const disc = half * half - det(m);
  if (disc < -EPS) return { kind: 'complex', re: half, im: Math.sqrt(-disc) };
  const root = Math.sqrt(Math.max(disc, 0));
  const values: [number, number] = [half + root, half - root];
  const v1 = eigenvectorFor(m, values[0]);
  const v2 = eigenvectorFor(m, values[1]);
  if (!v1 || !v2) return { kind: 'real', values, vectors: null };
  return { kind: 'real', values, vectors: [v1, v2] };
}

export interface Svd2 {
  /** Singular values, largest first, never negative. */
  s: [number, number];
  /** Left singular vectors: the axes of the ellipse that the unit circle becomes. */
  u: [Vec2, Vec2];
  /** Right singular vectors: the input directions that land on those axes. */
  v: [Vec2, Vec2];
}

export function svd2(m: Mat2): Svd2 {
  // MᵀM is symmetric, so its eigenvalues are real and its eigenvectors are at right angles.
  const a = m[0][0] * m[0][0] + m[1][0] * m[1][0];
  const b = m[0][0] * m[0][1] + m[1][0] * m[1][1];
  const d = m[0][1] * m[0][1] + m[1][1] * m[1][1];
  const half = (a + d) / 2;
  const root = Math.sqrt(Math.max(((a - d) / 2) ** 2 + b * b, 0));
  const l1 = half + root;
  const l2 = Math.max(half - root, 0);
  const s: [number, number] = [Math.sqrt(l1), Math.sqrt(l2)];

  let v1: Vec2;
  if (Math.abs(b) > EPS) v1 = unit([b, l1 - a]);
  else v1 = a >= d ? [1, 0] : [0, 1];
  const v2: Vec2 = [-v1[1], v1[0]];

  const mv1 = apply(m, v1);
  const u1: Vec2 = s[0] > EPS ? [mv1[0] / s[0], mv1[1] / s[0]] : [1, 0];
  const mv2 = apply(m, v2);
  const u2: Vec2 = s[1] > EPS ? [mv2[0] / s[1], mv2[1] / s[1]] : [-u1[1], u1[0]];
  return { s, u: [u1, u2], v: [v1, v2] };
}

/** How far v is from being an eigenvector: the sine of the angle between v and Mv (0 means same line). */
export function offLine(m: Mat2, v: Vec2): number | null {
  const mv = apply(m, v);
  if (norm(v) < EPS) return null;
  // Mv (almost) the zero vector: v is an eigenvector with eigenvalue 0.
  if (norm(mv) < 1e-6 * norm(v)) return null;
  return Math.abs(v[0] * mv[1] - v[1] * mv[0]) / (norm(mv) * norm(v));
}
