import { describe, expect, it } from 'vitest';
import { fitLine, rSquared, sse, type Pt } from '@/lib/least-squares';
import { accuracy, fit, meanLogLoss, meanSquaredError, objective, pointLoss, sigmoid } from '@/lib/logistic';

// Reference values from NumPy (np.linalg.lstsq), SciPy (BFGS) and scikit-learn 1.7.2 LogisticRegression.
const XS = [1, 2, 3, 4, 5, 6, 7, 8];
const YS = [2.1, 2.9, 4.2, 4.4, 5.8, 5.9, 7.4, 7.6];
const PTS: Pt[] = XS.map((x, i) => [x, YS[i]]);

describe('least squares', () => {
  it('matches np.linalg.lstsq', () => {
    const l = fitLine(PTS);
    expect(l.slope).toBeCloseTo(0.8035714, 6);
    expect(l.intercept).toBeCloseTo(1.4214286, 6);
    expect(sse(l, PTS)).toBeCloseTo(0.6582143, 6);
    expect(rSquared(l, PTS)).toBeCloseTo(0.9763051, 6);
  });

  it('beats any other line', () => {
    expect(sse({ slope: 1, intercept: 1 }, PTS)).toBeCloseTo(3.99, 6);
  });

  it('is pulled hard by one outlier', () => {
    const withOutlier: Pt[] = [...PTS, [9, 1]];
    const l = fitLine(withOutlier);
    expect(l.slope).toBeCloseTo(0.2933333, 6);
    expect(l.intercept).toBeCloseTo(3.1222222, 6);
    const r = 1 - (l.slope * 9 + l.intercept);
    expect((r * r) / sse(l, withOutlier)).toBeCloseTo(0.6111848, 6);
  });

  it('returns a flat line when every x is the same', () => {
    const l = fitLine([
      [2, 1],
      [2, 3],
    ]);
    expect(l).toEqual({ slope: 0, intercept: 2 });
  });
});

const FAIL = [0.5, 1.2, 1.8, 2.5, 3.1, 3.6, 4.6, 5.8];
const PASS = [3.3, 4.2, 5.2, 6.1, 6.8, 7.5, 8.4, 9.2];
const LX = [...FAIL, ...PASS];
const LY = [...FAIL.map(() => 0), ...PASS.map(() => 1)];

describe('logistic regression', () => {
  it('has a stable sigmoid and log loss', () => {
    expect(sigmoid(0)).toBe(0.5);
    expect(sigmoid(-800)).toBe(0);
    expect(sigmoid(800)).toBe(1);
    expect(pointLoss({ w: 1, b: 0 }, 800, 0)).toBeCloseTo(800, 9);
    expect(Number.isFinite(pointLoss({ w: 1, b: 0 }, -800, 1))).toBe(true);
  });

  it('computes loss, MSE and accuracy like NumPy', () => {
    const p = { w: 1, b: -5 };
    expect(meanLogLoss(p, LX, LY)).toBeCloseTo(0.3999923, 6);
    expect(meanSquaredError(p, LX, LY)).toBeCloseTo(0.1365134, 6);
    expect(accuracy(p, LX, LY)).toBe(0.8125);
    expect(pointLoss(p, 3.3, 1)).toBeCloseTo(1.8677860, 6);
  });

  it('fits the same weights as scikit-learn', () => {
    const none = fit(LX, LY, 0);
    expect(none.w).toBeCloseTo(0.9856461, 5);
    expect(none.b).toBeCloseTo(-4.4485999, 5);
    expect(objective(none, LX, LY, 0)).toBeCloseTo(0.3856671, 6);
    // scikit-learn's C equals 1 / (n * lambda) for this objective.
    const l2 = fit(LX, LY, 0.1);
    expect(l2.w).toBeCloseTo(0.7690867, 5);
    expect(l2.b).toBeCloseTo(-3.4889496, 5);
    const small = fit(LX, LY, 0.01);
    expect(small.w).toBeCloseTo(0.9527031, 5);
    expect(small.b).toBeCloseTo(-4.3030060, 5);
  });

  it('settles on separable data only with a penalty', () => {
    const fs = [0.5, 1.2, 1.8, 2.5, 3.1, 3.6, 4.2];
    const ps = [5.2, 5.8, 6.1, 6.8, 7.5, 8.4, 9.2];
    const x = [...fs, ...ps];
    const y = [...fs.map(() => 0), ...ps.map(() => 1)];
    const pen = fit(x, y, 0.1);
    expect(pen.w).toBeCloseTo(1.2473284, 5);
    expect(pen.b).toBeCloseTo(-5.8333339, 5);
    // Without a penalty every extra step makes the weight bigger and the loss smaller.
    const a = fit(x, y, 0, { w: 0, b: 0 }, 10);
    const b = fit(x, y, 0, { w: 0, b: 0 }, 20);
    expect(b.w).toBeGreaterThan(a.w);
    expect(meanLogLoss(b, x, y)).toBeLessThan(meanLogLoss(a, x, y));
  });
});
