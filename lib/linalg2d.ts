// Small 2D linear algebra for the widgets in lesson 1.1.
// Matrices are stored row by row: [[a, b], [c, d]] is the matrix with first row (a, b).

export type Vec2 = [number, number];
export type Mat2 = [[number, number], [number, number]];

const EPS = 1e-9;

export const dot = (a: Vec2, b: Vec2): number => a[0] * b[0] + a[1] * b[1];

export const norm = (a: Vec2): number => Math.hypot(a[0], a[1]);

/** Cosine of the angle between a and b, or null when either vector has zero length. */
export function cosine(a: Vec2, b: Vec2): number | null {
  const n = norm(a) * norm(b);
  if (n < EPS) return null;
  // Rounding can push the ratio a hair past ±1; clamp so acos never sees NaN.
  return Math.max(-1, Math.min(1, dot(a, b) / n));
}

/** Angle between a and b in degrees (0 to 180), or null when either vector has zero length. */
export function angleDeg(a: Vec2, b: Vec2): number | null {
  const c = cosine(a, b);
  return c === null ? null : (Math.acos(c) * 180) / Math.PI;
}

/**
 * Projection of b onto the line through a.
 * scalar: the signed length of the shadow, a·b / |a| (negative when b points away from a).
 * vector: the shadow itself, (a·b / |a|²) a.
 */
export function projectOnto(b: Vec2, a: Vec2): { scalar: number; vector: Vec2 } | null {
  const aa = dot(a, a);
  if (aa < EPS) return null;
  const k = dot(a, b) / aa;
  return { scalar: dot(a, b) / Math.sqrt(aa), vector: [k * a[0], k * a[1]] };
}

/** M times v. */
export function apply(m: Mat2, v: Vec2): Vec2 {
  return [m[0][0] * v[0] + m[0][1] * v[1], m[1][0] * v[0] + m[1][1] * v[1]];
}

/** The columns of M: where (1, 0) and (0, 1) land. */
export function columns(m: Mat2): [Vec2, Vec2] {
  return [
    [m[0][0], m[1][0]],
    [m[0][1], m[1][1]],
  ];
}

export const det = (m: Mat2): number => m[0][0] * m[1][1] - m[0][1] * m[1][0];

/** Number of independent columns: 2, 1 (everything lands on one line) or 0 (everything lands on the origin). */
export function rank(m: Mat2): 0 | 1 | 2 {
  if (Math.abs(det(m)) > EPS) return 2;
  const [c1, c2] = columns(m);
  return norm(c1) > EPS || norm(c2) > EPS ? 1 : 0;
}

/** One plain sentence about what M does to the plane, for the matrix explorer. */
export function describe(m: Mat2): string {
  const d = det(m);
  const r = rank(m);
  if (r === 0) return 'Every point lands on the origin. The determinant is 0 and the rank is 0.';
  if (r === 1)
    return 'The whole plane is squashed onto one line, so areas become 0 and the rank is 1. No inverse exists: many points land on the same spot, so you cannot work back to where they started.';
  const area = Math.abs(d);
  const scale =
    Math.abs(area - 1) < EPS ? 'Areas keep their size' : `Areas are multiplied by ${fmt(area)}`;
  const flip = d < 0 ? ', and the plane is flipped over (the determinant is negative)' : '';
  return `${scale}${flip}. Both columns point in different directions, so the rank is 2 and the matrix can be undone.`;
}

export const fmt = (n: number, digits = 2): string => {
  const r = Number(n.toFixed(digits));
  return Object.is(r, -0) ? '0' : String(r);
};
