import { describe, expect, it } from 'vitest';
import { BOOST_TEST, BOOST_TRAIN } from '@/lib/boost-data';
import { fitBooster, fitTree, mseByRound } from '@/lib/boosting';
import { SHAP_BACKGROUND, churnRisk, shapley, shapleySteps } from '@/lib/shapley';

// Reference values from scikit-learn 1.7.2:
// GradientBoostingRegressor(n_estimators=200, learning_rate=lr, max_depth=d,
// criterion="squared_error"), MSE from staged_predict.
const SKLEARN: Record<string, Record<number, [number, number]>> = {
  '1_1': { 1: [1.704138, 1.864478], 20: [0.301694, 0.895925], 200: [0.099228, 1.01026] },
  '1_3': { 1: [0.460418, 1.149146], 5: [0.168437, 1.21779], 200: [0, 1.222897] },
  '0.3_1': { 5: [1.753161, 1.779162], 100: [0.284839, 0.741046], 200: [0.207226, 0.772061] },
  '0.1_2': { 1: [3.819755, 3.958694], 20: [0.721777, 0.985505], 100: [0.137378, 0.898998] },
  '0.1_3': { 5: [1.850443, 2.105427], 100: [0.03992, 1.004066], 200: [0.004699, 1.142021] },
};

// scikit-learn's trees store X as float32, so a test point lying exactly on a split
// midpoint can fall on either side. Rounding x to float32 here reproduces its choices.
const f32 = (data: [number, number][]) => data.map(([x, y]) => [Math.fround(x), y] as [number, number]);
const TRAIN32 = f32(BOOST_TRAIN);
const TEST32 = f32(BOOST_TEST);

describe('gradient boosting', () => {
  it('fits the first stump to the residuals like scikit-learn', () => {
    const xs = BOOST_TRAIN.map((p) => p[0]);
    const mean = BOOST_TRAIN.reduce((s, p) => s + p[1], 0) / BOOST_TRAIN.length;
    expect(mean).toBeCloseTo(2.180833, 6);
    const t = fitTree(xs, BOOST_TRAIN.map((p) => p[1] - mean), 1);
    if (t.leaf || !t.left.leaf || !t.right.leaf) throw new Error('expected a stump');
    expect(t.threshold).toBeCloseTo(6.66, 6);
    expect(t.left.value).toBeCloseTo(-1.045484, 6);
    expect(t.right.value).toBeCloseTo(2.644461, 6);
  });

  for (const [key, rounds] of Object.entries(SKLEARN)) {
    const [lr, depth] = key.split('_').map(Number);
    it(`matches scikit-learn train and test MSE with learning rate ${lr}, depth ${depth}`, () => {
      const b = fitBooster(TRAIN32, 200, lr, depth);
      const tr = mseByRound(b, TRAIN32);
      const te = mseByRound(b, TEST32);
      for (const [r, [mtr, mte]] of Object.entries(rounds)) {
        expect(tr[Number(r)]).toBeCloseTo(mtr, 5);
        expect(te[Number(r)]).toBeCloseTo(mte, 5);
      }
    });
  }

  it('overfits fast with a large learning rate and deep trees, but not with small steps', () => {
    const fast = mseByRound(fitBooster(TRAIN32, 200, 1, 3), TEST32);
    const slow = mseByRound(fitBooster(TRAIN32, 200, 0.1, 2), TEST32);
    const argmin = (a: number[]) => a.indexOf(Math.min(...a));
    expect(argmin(fast)).toBe(2); // best test MSE after 2 rounds, then it gets worse
    expect(Math.min(...fast)).toBeCloseTo(1.096204, 5);
    expect(argmin(slow)).toBe(44);
    expect(Math.min(...slow)).toBeCloseTo(0.814117, 5);
  });
});

describe('exact Shapley values', () => {
  // Reference values from shap 0.54.1: shap.explainers.Exact with an Independent masker
  // over the same eight background rows.
  const CASES: [number[], number, number[]][] = [
    [[2, 5, 4], 70, [32.5, 7.5, 9]],
    [[3, 30, 0], 38, [25, -5, -3]],
    [[20, 8, 5], 20, [-11.25, 1.25, 9]],
    [[25, 36, 0], 8, [-8.75, -1.25, -3]],
    [[4, 11, 2], 58, [32.5, 7.5, -3]],
  ];

  it('has a base value equal to the average prediction over the background', () => {
    const avg = SHAP_BACKGROUND.reduce((s, z) => s + churnRisk(z), 0) / SHAP_BACKGROUND.length;
    expect(avg).toBe(21);
    expect(shapley(churnRisk, [2, 5, 4], SHAP_BACKGROUND).base).toBe(21);
  });

  for (const [x, pred, expected] of CASES) {
    it(`matches the shap library for customer ${x.join(', ')}`, () => {
      const r = shapley(churnRisk, x, SHAP_BACKGROUND);
      expect(r.prediction).toBe(pred);
      r.values.forEach((v, i) => expect(v).toBeCloseTo(expected[i], 10));
      // Efficiency: the values add up to prediction − base.
      expect(r.base + r.values.reduce((s, v) => s + v, 0)).toBeCloseTo(pred, 10);
      expect(r.coalitions).toHaveLength(8);
    });
  }

  it('gives a feature the model never uses a value of zero', () => {
    const r = shapley(([a, , c]) => a * 2 + c, [3, 99, 1], [[0, 0, 0], [1, 5, 2]]);
    expect(r.values[1]).toBe(0);
  });

  it('builds a Shapley value from weighted marginal contributions', () => {
    const steps = shapleySteps(churnRisk, [2, 5, 4], SHAP_BACKGROUND, 0);
    expect(steps.map((s) => s.weight)).toEqual([1 / 3, 1 / 6, 1 / 6, 1 / 3]);
    const phi = steps.reduce((s, st) => s + st.weight * (st.after - st.before), 0);
    expect(phi).toBeCloseTo(32.5, 10);
  });
});
