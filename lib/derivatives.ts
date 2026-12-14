// Functions and their exact derivatives, plus finite-difference estimates, for the slope explorer in lesson 1.3.

export type FnName = 'square' | 'cubic' | 'sin' | 'sigmoid' | 'relu';

export interface Fn {
  name: FnName;
  label: string;
  f: (x: number) => number;
  /** Exact derivative, or null where it does not exist. */
  df: (x: number) => number | null;
  /** Formula for the derivative, shown to the reader. */
  dfLabel: string;
  /** y range to draw. */
  yRange: [number, number];
}

const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));

export const FUNCTIONS: Record<FnName, Fn> = {
  square: { name: 'square', label: 'x²', f: (x) => x * x, df: (x) => 2 * x, dfLabel: '2x', yRange: [-1, 9] },
  cubic: {
    name: 'cubic',
    label: 'x³ − 3x',
    f: (x) => x ** 3 - 3 * x,
    df: (x) => 3 * x * x - 3,
    dfLabel: '3x² − 3',
    yRange: [-5, 5],
  },
  sin: { name: 'sin', label: 'sin x', f: Math.sin, df: Math.cos, dfLabel: 'cos x', yRange: [-1.5, 1.5] },
  sigmoid: {
    name: 'sigmoid',
    label: 'sigmoid σ(x)',
    f: sigmoid,
    df: (x) => sigmoid(x) * (1 - sigmoid(x)),
    dfLabel: 'σ(x)(1 − σ(x))',
    yRange: [-0.25, 1.25],
  },
  relu: {
    name: 'relu',
    label: 'ReLU max(0, x)',
    f: (x) => Math.max(0, x),
    df: (x) => (x > 0 ? 1 : x < 0 ? 0 : null),
    dfLabel: '1 if x > 0, 0 if x < 0',
    yRange: [-1, 3],
  },
};

/** (f(x + h) − f(x)) / h: error shrinks roughly in proportion to h. */
export const forwardDiff = (f: (x: number) => number, x: number, h: number) => (f(x + h) - f(x)) / h;

/** (f(x + h) − f(x − h)) / 2h: error shrinks roughly in proportion to h². */
export const centralDiff = (f: (x: number) => number, x: number, h: number) => (f(x + h) - f(x - h)) / (2 * h);
