// Four optimizers on three 2-D loss surfaces, for the optimizer race in lesson 1.7.
// The update rules follow PyTorch's torch.optim defaults, so the paths match PyTorch step for step.

export type Vec = [number, number];
export type OptName = 'sgd' | 'momentum' | 'rmsprop' | 'adam';
export type SurfaceName = 'bowl' | 'banana' | 'twovalleys';

export interface Surface {
  name: SurfaceName;
  label: string;
  f: (p: Vec) => number;
  grad: (p: Vec) => Vec;
  start: Vec;
  /** [xmin, xmax, ymin, ymax] to draw. */
  bounds: [number, number, number, number];
  /** Default learning rate for each optimizer on this surface. */
  lr: Record<OptName, number>;
  steps: number;
}

export const SURFACES: Record<SurfaceName, Surface> = {
  bowl: {
    name: 'bowl',
    label: 'Long, narrow bowl',
    // Convex, but 25 times steeper across than along: badly conditioned.
    f: ([x, y]) => 0.5 * (x * x + 25 * y * y),
    grad: ([x, y]) => [x, 25 * y],
    start: [-1.8, 0.8],
    bounds: [-2, 2, -1, 1],
    lr: { sgd: 0.07, momentum: 0.008, rmsprop: 0.02, adam: 0.1 },
    steps: 30,
  },
  banana: {
    name: 'banana',
    label: 'Curved valley (Rosenbrock)',
    f: ([x, y]) => (1 - x) ** 2 + 100 * (y - x * x) ** 2,
    grad: ([x, y]) => [-2 * (1 - x) - 400 * x * (y - x * x), 200 * (y - x * x)],
    start: [-1.5, 2],
    bounds: [-2, 2, -1, 3],
    lr: { sgd: 0.002, momentum: 0.001, rmsprop: 0.01, adam: 0.05 },
    steps: 500,
  },
  twovalleys: {
    name: 'twovalleys',
    label: 'Two valleys (non-convex)',
    // A shallow valley near x = 1 and a deeper one near x = −1.
    f: ([x, y]) => (x * x - 1) ** 2 + 0.6 * y * y + 0.25 * x,
    grad: ([x, y]) => [4 * x * (x * x - 1) + 0.25, 1.2 * y],
    start: [1.7, 1.2],
    bounds: [-2, 2, -1.5, 1.5],
    lr: { sgd: 0.05, momentum: 0.05, rmsprop: 0.02, adam: 0.1 },
    steps: 150,
  },
};

export interface Run {
  path: Vec[];
  diverged: boolean;
}

const LIMIT = 1e6;

/** Runs one optimizer for `steps` steps and returns every point it visited (including the start). */
export function runOptimizer(surface: Surface, opt: OptName, lr: number, steps: number): Run {
  let p: Vec = [...surface.start];
  const path: Vec[] = [[...p]];
  let v: Vec = [0, 0]; // momentum buffer, or Adam's first moment
  let s: Vec = [0, 0]; // squared-gradient average (RMSProp, Adam)
  const eps = 1e-8;
  for (let t = 1; t <= steps; t++) {
    const g = surface.grad(p);
    if (opt === 'sgd') {
      p = [p[0] - lr * g[0], p[1] - lr * g[1]];
    } else if (opt === 'momentum') {
      // PyTorch: v = 0.9 v + g (v = g on the first step), p = p − lr v
      v = t === 1 ? [g[0], g[1]] : [0.9 * v[0] + g[0], 0.9 * v[1] + g[1]];
      p = [p[0] - lr * v[0], p[1] - lr * v[1]];
    } else if (opt === 'rmsprop') {
      // PyTorch defaults: alpha = 0.99
      s = [0.99 * s[0] + 0.01 * g[0] * g[0], 0.99 * s[1] + 0.01 * g[1] * g[1]];
      p = [p[0] - (lr * g[0]) / (Math.sqrt(s[0]) + eps), p[1] - (lr * g[1]) / (Math.sqrt(s[1]) + eps)];
    } else {
      // Adam with betas (0.9, 0.999) and bias correction
      v = [0.9 * v[0] + 0.1 * g[0], 0.9 * v[1] + 0.1 * g[1]];
      s = [0.999 * s[0] + 0.001 * g[0] * g[0], 0.999 * s[1] + 0.001 * g[1] * g[1]];
      const c1 = 1 - 0.9 ** t;
      const c2 = 1 - 0.999 ** t;
      p = [
        p[0] - (lr * (v[0] / c1)) / (Math.sqrt(s[0] / c2) + eps),
        p[1] - (lr * (v[1] / c1)) / (Math.sqrt(s[1] / c2) + eps),
      ];
    }
    if (!Number.isFinite(p[0]) || !Number.isFinite(p[1]) || Math.abs(p[0]) > LIMIT || Math.abs(p[1]) > LIMIT) {
      return { path, diverged: true };
    }
    path.push([...p]);
  }
  return { path, diverged: false };
}
