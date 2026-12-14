// A classifier's scores as two overlapping bell curves (the "binormal" model), for lessons 2.5 and 2.6.
// Negatives score N(0, 1), positives N(d, 1). With a prevalence π and a population of n people,
// every threshold t gives expected confusion-matrix counts, so all metrics are exact, not sampled.

import { normCdf } from './stats';

export interface Confusion {
  tp: number;
  fp: number;
  fn: number;
  tn: number;
}

export function confusion(d: number, prevalence: number, t: number, n = 10000): Confusion {
  const pos = n * prevalence;
  const neg = n - pos;
  const tp = pos * (1 - normCdf(t - d));
  const fp = neg * (1 - normCdf(t));
  return { tp, fp, fn: pos - tp, tn: neg - fp };
}

export function metrics(c: Confusion) {
  const { tp, fp, fn, tn } = c;
  const precision = tp + fp > 0 ? tp / (tp + fp) : 1; // nothing flagged: no false alarms
  const recall = tp + fn > 0 ? tp / (tp + fn) : 0;
  const fpr = fp + tn > 0 ? fp / (fp + tn) : 0;
  const f1 = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;
  const accuracy = (tp + tn) / (tp + fp + fn + tn);
  return { precision, recall, fpr, f1, accuracy };
}

/** ROC-AUC of the binormal model: the chance a random positive outscores a random negative. */
export const rocAuc = (d: number) => normCdf(d / Math.SQRT2);

/** Probability of being positive given a score s (Bayes' theorem with the two bell curves). */
export function posterior(d: number, prevalence: number, s: number): number {
  const lr = Math.exp(d * s - (d * d) / 2); // ratio of the two normal densities at s
  return (prevalence * lr) / (prevalence * lr + (1 - prevalence));
}

/** Score threshold at which the posterior probability equals p. */
export function thresholdForProbability(d: number, prevalence: number, p: number): number {
  const logit = Math.log(p / (1 - p)) - Math.log(prevalence / (1 - prevalence));
  return logit / d + d / 2;
}

const GRID = Array.from({ length: 2401 }, (_, i) => 8 - i * 0.01); // thresholds from high to low

/** Points of the ROC curve (fpr, recall) and PR curve (recall, precision) over a threshold grid. */
export function curves(d: number, prevalence: number) {
  return GRID.map((t) => {
    const m = metrics(confusion(d, prevalence, t));
    return { t, ...m };
  });
}

/** Average precision (area under the PR curve, step-wise as scikit-learn computes it). */
export function averagePrecision(d: number, prevalence: number): number {
  let ap = 0;
  let prevRecall = 0;
  for (const t of GRID) {
    const m = metrics(confusion(d, prevalence, t));
    ap += (m.recall - prevRecall) * m.precision;
    prevRecall = m.recall;
  }
  return ap;
}

/** Expected cost of the confusion matrix, given the cost of one missed positive and one false alarm. */
export const cost = (c: Confusion, costFn: number, costFp: number) => c.fn * costFn + c.fp * costFp;

/** The threshold that minimises expected cost: posterior probability = costFp / (costFp + costFn). */
export function costOptimalThreshold(d: number, prevalence: number, costFn: number, costFp: number): number {
  return thresholdForProbability(d, prevalence, costFp / (costFp + costFn));
}
