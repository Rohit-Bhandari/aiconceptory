/** Normal distribution function (Abramowitz and Stegun 7.1.26, error below 1.5e-7). */
export function normalCdf(z: number): number {
  const x = Math.abs(z) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * x);
  const erf = 1 - (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t) * Math.exp(-x * x);
  return z >= 0 ? (1 + erf) / 2 : (1 - erf) / 2;
}

/** 95% Wilson interval for a share. */
export function wilson(p: number, n: number, z = 1.959964): [number, number] {
  const d = 1 + (z * z) / n;
  const mid = (p + (z * z) / (2 * n)) / d;
  const half = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / d;
  return [mid - half, mid + half];
}

export interface Gap {
  gap: number;
  low: number;
  high: number;
  /** How often two equally good models would show a gap at least this large. */
  luck: number;
  /** Questions needed before a gap of this size is outside the 95% range. */
  needed: number;
}

/**
 * Compares two shares measured on n questions.
 * `differ` is the share of questions on which exactly one model is right; leave it out for different question sets.
 */
export function compare(a: number, b: number, n: number, differ?: number): Gap {
  const gap = b - a;
  const variance = differ === undefined ? a * (1 - a) + b * (1 - b) : differ - gap * gap;
  const pooled = (a + b) / 2;
  const nullVariance = differ === undefined ? 2 * pooled * (1 - pooled) : differ;
  const half = 1.959964 * Math.sqrt(variance / n);
  return {
    gap,
    low: gap - half,
    high: gap + half,
    luck: gap === 0 ? 1 : 2 * (1 - normalCdf(Math.abs(gap) / Math.sqrt(nullVariance / n))),
    needed: gap === 0 ? Infinity : Math.ceil((1.959964 ** 2 * variance) / (gap * gap)),
  };
}
