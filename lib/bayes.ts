// Bayes' theorem for a yes/no test, and estimates of a coin's bias, for the widgets in lesson 1.4.

export interface TestSetup {
  /** P(condition): the base rate. */
  prevalence: number;
  /** P(positive | condition): the true positive rate. */
  sensitivity: number;
  /** P(negative | no condition): the true negative rate. */
  specificity: number;
}

export interface TestResult {
  truePos: number;
  falsePos: number;
  falseNeg: number;
  trueNeg: number;
  /** P(condition | positive). */
  ppv: number;
  /** P(no condition | negative). */
  npv: number;
}

/** Shares of the whole population in each of the four boxes, and the two posteriors. */
export function bayesTest({ prevalence: p, sensitivity: se, specificity: sp }: TestSetup): TestResult {
  const truePos = p * se;
  const falseNeg = p * (1 - se);
  const falsePos = (1 - p) * (1 - sp);
  const trueNeg = (1 - p) * sp;
  const pos = truePos + falsePos;
  const neg = trueNeg + falseNeg;
  return {
    truePos,
    falsePos,
    falseNeg,
    trueNeg,
    ppv: pos > 0 ? truePos / pos : 0,
    npv: neg > 0 ? trueNeg / neg : 0,
  };
}

/** Maximum likelihood estimate of P(heads): the observed share. null with no flips. */
export const mle = (heads: number, flips: number) => (flips > 0 ? heads / flips : null);

/**
 * MAP estimate with a Beta(a, b) prior: the peak of the posterior Beta(heads + a, tails + b).
 * Defined when both posterior parameters exceed 1; otherwise the peak sits at an edge.
 */
export function mapEstimate(heads: number, flips: number, a: number, b: number): number | null {
  const alpha = heads + a;
  const beta = flips - heads + b;
  if (alpha > 1 && beta > 1) return (alpha - 1) / (alpha + beta - 2);
  if (alpha > 1 && beta <= 1) return 1;
  if (beta > 1 && alpha <= 1) return 0;
  return null;
}

/** Mean of the posterior Beta(heads + a, tails + b). */
export const posteriorMean = (heads: number, flips: number, a: number, b: number) => (heads + a) / (flips + a + b);

// Lanczos approximation of log Γ(x), accurate to about 15 digits for x > 0.
const LANCZOS = [
  676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905,
  -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7,
];
export function logGamma(x: number): number {
  if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - logGamma(1 - x);
  const z = x - 1;
  let s = 0.99999999999980993;
  LANCZOS.forEach((c, i) => (s += c / (z + i + 1)));
  const t = z + LANCZOS.length - 0.5;
  return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(s);
}

/** Density of the Beta(a, b) distribution at x in (0, 1). */
export function betaPdf(x: number, a: number, b: number): number {
  if (x <= 0 || x >= 1) return 0;
  return Math.exp((a - 1) * Math.log(x) + (b - 1) * Math.log(1 - x) + logGamma(a + b) - logGamma(a) - logGamma(b));
}
