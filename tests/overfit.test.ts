import { describe, expect, it } from 'vitest';
import { errorCurve, fitPoly, lstsq, mse, TRAIN_X, TRAIN_Y, VAL_X, VAL_Y } from '@/lib/overfit';

// Reference values from NumPy 2.2.6: np.linalg.lstsq on the same stacked design
// [vander(2x − 1); √λ·I without the intercept column].
const cases: { d: number; l: number; w: number[]; train: number; val: number }[] = [
  { d: 1, l: 0, w: [-0.125672, -1.14659], train: 0.144408, val: 0.311564 },
  { d: 3, l: 0, w: [-0.205278, -2.372859, 0.256009], train: 0.0391, val: 0.090354 },
  { d: 9, l: 0, w: [-0.04784, -2.610417, -4.540008], train: 0.01931, val: 18.766435 },
  { d: 12, l: 1e-3, w: [-0.058727, -2.143974, -1.295225], train: 0.02253, val: 0.199332 },
  { d: 12, l: 0.1, w: [-0.12723, -1.756056, -0.132744], train: 0.038113, val: 0.143937 },
];

describe('polynomial ridge fit matches NumPy', () => {
  for (const c of cases) {
    it(`degree ${c.d}, λ = ${c.l}`, () => {
      const w = fitPoly(TRAIN_X, TRAIN_Y, c.d, c.l);
      c.w.forEach((v, j) => expect(w[j]).toBeCloseTo(v, 4));
      expect(mse(w, TRAIN_X, TRAIN_Y)).toBeCloseTo(c.train, 5);
      expect(mse(w, VAL_X, VAL_Y) / c.val).toBeCloseTo(1, 4);
    });
  }

  it('degree 12 with no penalty fits the training points almost exactly and fails badly on validation', () => {
    const w = fitPoly(TRAIN_X, TRAIN_Y, 12, 0);
    expect(mse(w, TRAIN_X, TRAIN_Y)).toBeCloseTo(0.005859, 4);
    expect(mse(w, VAL_X, VAL_Y) / 76456.9968).toBeCloseTo(1, 2);
  });

  it('lstsq solves an exactly determined system', () => {
    expect(lstsq([[2, 1], [1, 3]], [3, 5]).map((v) => +v.toFixed(10))).toEqual([0.8, 1.4]);
  });
});

describe('errorCurve', () => {
  it('training error never rises with degree; validation error is lowest at degree 3', () => {
    const curve = errorCurve(0);
    for (let d = 1; d < curve.length; d++) expect(curve[d].train).toBeLessThanOrEqual(curve[d - 1].train + 1e-12);
    const best = curve.reduce((a, b) => (b.val < a.val ? b : a));
    expect(best.degree).toBe(3);
  });
});
