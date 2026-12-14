// Normal-distribution helpers, A/B test sample sizes and a peeking simulation, for lesson 1.5.

/** Standard normal CDF, via the complementary error function (Numerical Recipes erfc, |error| < 1.2e-7). */
export function normCdf(z: number): number {
  const x = Math.abs(z) / Math.SQRT2;
  const t = 1 / (1 + 0.5 * x);
  const erfc =
    t *
    Math.exp(
      -x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))),
    );
  return z >= 0 ? 1 - erfc / 2 : erfc / 2;
}

/** Inverse standard normal CDF (Acklam's algorithm, relative error about 1e-9). */
export function normInv(p: number): number {
  if (p <= 0 || p >= 1) throw new Error('p must be in (0, 1)');
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239];
  const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
  const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
  const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
  const lo = 0.02425;
  if (p < lo) {
    const q = Math.sqrt(-2 * Math.log(p));
    return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  if (p > 1 - lo) return -normInv(1 - p);
  const q = p - 0.5;
  const r = q * q;
  return ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
}

/**
 * Users needed in EACH group to detect a change in a conversion rate from p1 to p2
 * with a two-sided z-test at level alpha and the given power.
 */
export function sampleSizePerGroup(p1: number, p2: number, alpha = 0.05, power = 0.8): number {
  const za = normInv(1 - alpha / 2);
  const zb = normInv(power);
  const pBar = (p1 + p2) / 2;
  const top = za * Math.sqrt(2 * pBar * (1 - pBar)) + zb * Math.sqrt(p1 * (1 - p1) + p2 * (1 - p2));
  return Math.ceil((top * top) / ((p2 - p1) * (p2 - p1)));
}

/** Two-sided p-value of the pooled two-proportion z-test. */
export function twoPropPValue(x1: number, n1: number, x2: number, n2: number): number {
  const p = (x1 + x2) / (n1 + n2);
  const se = Math.sqrt(p * (1 - p) * (1 / n1 + 1 / n2));
  if (se === 0) return 1;
  const z = (x2 / n2 - x1 / n1) / se;
  return 2 * (1 - normCdf(Math.abs(z)));
}

/** A small seeded random number generator (mulberry32), so simulations repeat exactly. */
export function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface PeekResult {
  /** Share of A/A tests declared significant at some look, when stopping at the first p < alpha. */
  peeking: number;
  /** Share declared significant when testing only once, at the end. */
  once: number;
}

/**
 * Simulates A/A tests (no real difference) with `looks` equally spaced checks.
 * Conversions per look come from a normal approximation to the binomial, which is accurate at these sizes.
 */
export function simulatePeeking({
  experiments = 2000,
  looks = 20,
  usersPerLook = 500,
  rate = 0.1,
  alpha = 0.05,
  seed = 42,
}: Partial<{ experiments: number; looks: number; usersPerLook: number; rate: number; alpha: number; seed: number }> = {}): PeekResult {
  const rand = seeded(seed);
  const gauss = () => {
    const u = Math.max(rand(), 1e-12);
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand());
  };
  const sd = Math.sqrt(usersPerLook * rate * (1 - rate));
  let peekHits = 0;
  let onceHits = 0;
  for (let e = 0; e < experiments; e++) {
    let a = 0;
    let b = 0;
    let stopped = false;
    for (let k = 1; k <= looks; k++) {
      a += Math.max(0, Math.round(usersPerLook * rate + sd * gauss()));
      b += Math.max(0, Math.round(usersPerLook * rate + sd * gauss()));
      const p = twoPropPValue(a, k * usersPerLook, b, k * usersPerLook);
      if (!stopped && p < alpha) stopped = true;
      if (k === looks && p < alpha) onceHits++;
    }
    if (stopped) peekHits++;
  }
  return { peeking: peekHits / experiments, once: onceHits / experiments };
}
