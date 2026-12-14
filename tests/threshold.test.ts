import { describe, expect, it } from 'vitest';
import {
  averagePrecision,
  confusion,
  cost,
  costOptimalThreshold,
  metrics,
  posterior,
  rocAuc,
  thresholdForProbability,
} from '@/lib/threshold';

// Reference values from SciPy 1.15 (norm.sf, norm.pdf) and scikit-learn 1.7 (average_precision_score
// and roc_auc_score on 4 million simulated scores).
describe('binormal confusion matrix', () => {
  it('matches SciPy at d = 1.5, 10% positives, threshold 1.0', () => {
    const c = confusion(1.5, 0.1, 1.0);
    expect(c.tp).toBeCloseTo(691.4625, 2);
    expect(c.fp).toBeCloseTo(1427.8973, 2);
    const m = metrics(c);
    expect(m.precision).toBeCloseTo(0.32626, 4);
    expect(m.recall).toBeCloseTo(0.691462, 4);
    expect(m.f1).toBeCloseTo(0.443336, 4);
    expect(m.accuracy).toBeCloseTo(0.826357, 4);
  });

  it('precision collapses when positives get rarer, recall does not move', () => {
    const m = metrics(confusion(1.5, 0.01, 1.0));
    expect(m.precision).toBeCloseTo(0.042167, 4);
    expect(m.recall).toBeCloseTo(0.691462, 4);
  });

  it('another point: d = 2, 5% positives, threshold 2.5', () => {
    const m = metrics(confusion(2, 0.05, 2.5));
    expect(m.precision).toBeCloseTo(0.723382, 4);
    expect(m.recall).toBeCloseTo(0.308538, 4);
  });
});

describe('summary metrics', () => {
  it('ROC-AUC does not depend on prevalence', () => {
    expect(rocAuc(1.5)).toBeCloseTo(0.855578, 5);
  });

  it('average precision matches scikit-learn on a large sample, and falls with prevalence', () => {
    expect(averagePrecision(1.5, 0.1)).toBeCloseTo(0.4786, 2);
    expect(averagePrecision(1.5, 0.01)).toBeCloseTo(0.1148, 2);
  });

  it('posterior probability and its inverse', () => {
    expect(posterior(1.5, 0.1, 1.0)).toBeCloseTo(0.139167, 5);
    expect(thresholdForProbability(1.5, 0.1, posterior(1.5, 0.1, 1.0))).toBeCloseTo(1.0, 8);
  });

  it('the cost-optimal threshold is where the posterior equals cFP / (cFP + cFN), and nothing nearby is cheaper', () => {
    const t = costOptimalThreshold(1.5, 0.1, 10, 1);
    expect(t).toBeCloseTo(0.67976, 4);
    const at = (x: number) => cost(confusion(1.5, 0.1, x), 10, 1);
    expect(at(t)).toBeLessThan(at(t - 0.1));
    expect(at(t)).toBeLessThan(at(t + 0.1));
  });
});
