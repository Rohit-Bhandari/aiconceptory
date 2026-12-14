import { describe, expect, it } from 'vitest';
import { bayesTest, betaPdf, logGamma, mapEstimate, mle, posteriorMean } from '@/lib/bayes';

// Reference values from SciPy 1.15 (scipy.special.gammaln, scipy.stats.beta.pdf).
describe('bayesTest', () => {
  it('gives the classic answer: a 90%-sensitive, 95%-specific test for a 1% condition', () => {
    const r = bayesTest({ prevalence: 0.01, sensitivity: 0.9, specificity: 0.95 });
    expect(r.ppv).toBeCloseTo(0.15384615384615374, 12);
    expect(r.npv).toBeCloseTo(0.9989378651088688, 12);
    expect(r.truePos + r.falsePos + r.falseNeg + r.trueNeg).toBeCloseTo(1, 12);
  });

  it('approaches certainty when the test is perfect', () => {
    expect(bayesTest({ prevalence: 0.01, sensitivity: 1, specificity: 1 }).ppv).toBe(1);
  });
});

describe('coin estimates', () => {
  it('MLE is the observed share, and undefined with no data', () => {
    expect(mle(3, 3)).toBe(1);
    expect(mle(7, 10)).toBe(0.7);
    expect(mle(0, 0)).toBeNull();
  });

  it('MAP pulls the estimate towards the prior, and equals MLE under a flat prior', () => {
    expect(mapEstimate(3, 3, 1, 1)).toBe(1);
    expect(mapEstimate(3, 3, 5, 5)).toBeCloseTo(7 / 11, 12);
    expect(mapEstimate(70, 100, 5, 5)).toBeCloseTo(74 / 108, 12);
    expect(mapEstimate(0, 0, 1, 1)).toBeNull();
  });

  it('gives the posterior mean (heads + a) / (flips + a + b)', () => {
    expect(posteriorMean(3, 3, 1, 1)).toBe(0.8);
  });
});

describe('beta density', () => {
  it('matches SciPy', () => {
    expect(logGamma(0.5)).toBeCloseTo(0.5723649429247, 10);
    expect(logGamma(5)).toBeCloseTo(3.1780538303479458, 10);
    expect(logGamma(10.3)).toBeCloseTo(13.482036786138359, 10);
    expect(betaPdf(0.3, 2, 5)).toBeCloseTo(2.1609, 8);
    expect(betaPdf(0.75, 8, 3)).toBeCloseTo(3.0033874511718746, 8);
    expect(betaPdf(0.5, 50, 50)).toBeCloseTo(7.9589237387178855, 8);
  });
});
