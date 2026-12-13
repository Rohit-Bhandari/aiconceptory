// The home page demo: plain gradient descent on one fixed 2-D loss.
//
// f(x, y) = 0.5 * (A * u^2 + B * v^2), where (u, v) is the offset from MINIMUM rotated by ANGLE.
// That is a tilted, elongated bowl: one wide, shallow valley (curvature A along u) with steep
// walls (curvature B along v). Each step multiplies the u and v offsets by (1 - lr*A) and
// (1 - lr*B), so with A = 0.5 and B = 2:
//   lr < 1    both factors shrink: the ball settles (zigzagging across the valley above lr 0.5)
//   lr = 1    the steep factor is -1: the ball bounces wall to wall for ever
//   lr > 1    the steep factor is below -1: every step overshoots further and the ball escapes
//   lr ~0.001 both factors are almost 1: the ball barely moves in 100 steps

export type Point = { x: number; y: number };
export type RunKind = 'settling' | 'overshooting' | 'slow';

export const MINIMUM: Point = Object.freeze({ x: 1, y: 0 });
export const START: Point = Object.freeze({ x: -2.4, y: 1.4 });

/** Curvature along the valley floor (shallow). */
export const A = 0.5;
/** Curvature across the valley (steep). */
export const B = 2;
/** Tilt of the valley, in radians (counter-clockwise, y up). */
export const ANGLE = (-14 * Math.PI) / 180;

const COS = Math.cos(ANGLE);
const SIN = Math.sin(ANGLE);

function toValley(p: Point): { u: number; v: number } {
  const dx = p.x - MINIMUM.x;
  const dy = p.y - MINIMUM.y;
  return { u: COS * dx + SIN * dy, v: -SIN * dx + COS * dy };
}

export function loss(p: Point): number {
  const { u, v } = toValley(p);
  return 0.5 * (A * u * u + B * v * v);
}

export function gradient(p: Point): Point {
  const { u, v } = toValley(p);
  const gu = A * u;
  const gv = B * v;
  return { x: COS * gu - SIN * gv, y: SIN * gu + COS * gv };
}

export function step(p: Point, lr: number): Point {
  const g = gradient(p);
  return { x: p.x - lr * g.x, y: p.y - lr * g.y };
}

/** The start point followed by `steps` gradient steps (steps + 1 points). */
export function run(start: Point, lr: number, steps: number): Point[] {
  const path: Point[] = [{ x: start.x, y: start.y }];
  let p = path[0];
  for (let i = 0; i < steps; i++) {
    p = step(p, lr);
    path.push(p);
  }
  return path;
}

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

/** Ends within this share of the starting distance: the run counts as settled. */
const SETTLED = 0.1;

/**
 * Plain-words verdict on a run:
 * - overshooting: it ends no closer than it started, or it is still jumping across the valley
 * - settling: it ends close to the minimum
 * - slow: it is heading the right way but has not got there
 */
export function describeRun(path: Point[], minimum: Point = MINIMUM): RunKind {
  const first = path[0];
  const last = path[path.length - 1];
  const d0 = distance(first, minimum);
  const d1 = distance(last, minimum);
  if (!Number.isFinite(d1) || d1 >= d0) return 'overshooting';
  if (d1 <= SETTLED * d0) return 'settling';
  if (path.length >= 2) {
    // Crossing the valley floor on the last step means the steps are too big, not too small.
    const prev = toValley(path[path.length - 2]);
    const now = toValley(last);
    if (Math.sign(prev.v) * Math.sign(now.v) < 0) return 'overshooting';
  }
  return 'slow';
}
