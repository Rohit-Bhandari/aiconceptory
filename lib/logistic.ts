// One-feature logistic regression for the lesson 3.2 widget.
// Model: p = sigmoid(w * x + b). Loss: mean log loss + (lambda / 2) * w^2 (the intercept is not penalised).

export interface Params {
  w: number;
  b: number;
}

/** A sigmoid that never overflows: for very negative z it uses e^z / (1 + e^z). */
export function sigmoid(z: number): number {
  if (z >= 0) return 1 / (1 + Math.exp(-z));
  const e = Math.exp(z);
  return e / (1 + e);
}

/** log(1 + e^z) without overflow. */
const softplus = (z: number) => (z > 0 ? z + Math.log1p(Math.exp(-z)) : Math.log1p(Math.exp(z)));

/** Log loss of one example, written in terms of z so it stays finite: log(1 + e^z) - y z. */
export const pointLoss = (p: Params, x: number, y: number) => {
  const z = p.w * x + p.b;
  return softplus(z) - y * z;
};

export function meanLogLoss(p: Params, xs: number[], ys: number[]): number {
  let s = 0;
  for (let i = 0; i < xs.length; i++) s += pointLoss(p, xs[i], ys[i]);
  return s / xs.length;
}

export function objective(p: Params, xs: number[], ys: number[], lambda: number): number {
  return meanLogLoss(p, xs, ys) + 0.5 * lambda * p.w * p.w;
}

/** Mean squared error between the predicted probabilities and the 0/1 labels. */
export function meanSquaredError(p: Params, xs: number[], ys: number[]): number {
  let s = 0;
  for (let i = 0; i < xs.length; i++) s += (sigmoid(p.w * xs[i] + p.b) - ys[i]) ** 2;
  return s / xs.length;
}

export function accuracy(p: Params, xs: number[], ys: number[], threshold = 0.5): number {
  let c = 0;
  for (let i = 0; i < xs.length; i++) if ((sigmoid(p.w * xs[i] + p.b) >= threshold ? 1 : 0) === ys[i]) c++;
  return c / xs.length;
}

/** Gradient of the objective: the familiar mean of (p - y) * x, plus the penalty term. */
export function gradient(p: Params, xs: number[], ys: number[], lambda: number): Params {
  let gw = 0;
  let gb = 0;
  for (let i = 0; i < xs.length; i++) {
    const e = sigmoid(p.w * xs[i] + p.b) - ys[i];
    gw += e * xs[i];
    gb += e;
  }
  const n = xs.length;
  return { w: gw / n + lambda * p.w, b: gb / n };
}

/**
 * One Newton step on the objective. With two parameters the Hessian is a 2x2 matrix, so this is cheap,
 * and it converges in a handful of steps where plain gradient descent needs thousands.
 */
export function newtonStep(p: Params, xs: number[], ys: number[], lambda: number): Params {
  const g = gradient(p, xs, ys, lambda);
  let hww = 0;
  let hwb = 0;
  let hbb = 0;
  for (const x of xs) {
    const q = sigmoid(p.w * x + p.b);
    const s = q * (1 - q);
    hww += s * x * x;
    hwb += s * x;
    hbb += s;
  }
  const n = xs.length;
  hww = hww / n + lambda;
  hwb /= n;
  hbb = hbb / n + 1e-12;
  const det = hww * hbb - hwb * hwb;
  if (!(Math.abs(det) > 1e-18)) return { w: p.w - g.w, b: p.b - g.b };
  return {
    w: p.w - (hbb * g.w - hwb * g.b) / det,
    b: p.b - (hww * g.b - hwb * g.w) / det,
  };
}

/** Run Newton steps until the objective stops improving (or `steps` runs out). */
export function fit(xs: number[], ys: number[], lambda: number, start: Params = { w: 0, b: 0 }, steps = 50): Params {
  let p = start;
  for (let i = 0; i < steps; i++) {
    const next = newtonStep(p, xs, ys, lambda);
    if (Math.abs(next.w - p.w) < 1e-12 && Math.abs(next.b - p.b) < 1e-12) return next;
    p = next;
  }
  return p;
}
