import { describe, expect, it } from 'vitest';
import ref from './fixtures/recsys-backtest-ref.json';
import { KIND, LAMBDAS, MU, RATINGS, TEST_CELLS, TRAIN_CELLS, predict, recommend, rmse, solve, train } from '@/lib/recsys';
import { SERIES, foldMae, forecast, shuffledKFold, timeSeriesSplit } from '@/lib/backtest';

describe('matrix factorisation (ALS) matches NumPy', () => {
  it('uses the same data split', () => {
    expect(TRAIN_CELLS).toHaveLength(26);
    expect(TEST_CELLS).toHaveLength(6);
    expect(MU).toBeCloseTo(ref.recsys.mu, 12);
    KIND.forEach((row, u) => row.forEach((k, i) => expect(k === 'none').toBe(RATINGS[u][i] === 0)));
  });

  it('solves small linear systems', () => {
    const x = solve([[2, 1], [1, 3]], [3, 5]);
    expect(x[0]).toBeCloseTo(0.8, 12);
    expect(x[1]).toBeCloseTo(1.4, 12);
  });

  it.each(ref.recsys.cases.map((c) => [c.k, c.lam, c.sweeps, c] as const))(
    'k=%i, lambda=%f, %i sweeps',
    (k, lam, sweeps, c) => {
      // With 3 factors and tiny lambda, some users and films have fewer ratings than factors, so each
      // least-squares system is nearly singular and rounding differences (LAPACK vs our elimination) grow
      // from sweep to sweep. Those cases agree closely once training has converged (100 sweeps) and only
      // roughly part-way; every other case agrees to 7 decimal places.
      const unstable = k === 3 && lam < 0.3;
      const f = train(k, lam, sweeps);
      if (unstable) {
        if (sweeps === 100) {
          c.pred.forEach((row: number[], u: number) => row.forEach((p: number, i: number) => expect(predict(f, u, i)).toBeCloseTo(p, 2)));
        }
        expect(Math.abs(rmse(f, TRAIN_CELLS) - c.train)).toBeLessThan(0.05);
        expect(Math.abs(rmse(f, TEST_CELLS) - c.test)).toBeLessThan(0.1);
        return;
      }
      c.pred.forEach((row: number[], u: number) => row.forEach((p: number, i: number) => expect(predict(f, u, i)).toBeCloseTo(p, 7)));
      expect(rmse(f, TRAIN_CELLS)).toBeCloseTo(c.train, 7);
      expect(rmse(f, TEST_CELLS)).toBeCloseTo(c.test, 7);
    },
  );

  it('shows underfitting, a good fit and overfitting on held-out ratings', () => {
    expect(LAMBDAS).toContain(0.1);
    const t = (k: number, lam: number, s = 100) => rmse(train(k, lam, s), TEST_CELLS);
    expect(t(2, 0.1)).toBeLessThan(0.5);
    expect(t(1, 0.1)).toBeGreaterThan(1.2);
    expect(rmse(train(3, 0.1, 100), TRAIN_CELLS)).toBeLessThan(0.1);
    expect(t(3, 0.1)).toBeGreaterThan(1.3);
    expect(t(3, 0.1, 10)).toBeLessThan(0.7); // stopping early helps
    expect(t(2, 10)).toBeCloseTo(t(1, 10), 6); // heavy regularisation predicts the average for everyone
  });

  it('recommends unrated films, best first', () => {
    const recs = recommend(train(2, 0.1, 100), 1);
    expect(recs.map((r) => r.film)).toEqual([0, 2, 4, 3]);
  });
});

describe('time-series splits and forecasts match scikit-learn and NumPy', () => {
  it.each(ref.backtest.cases.map((c) => [c.folds, c.h, c.gap, c.maxTrain, c] as const))(
    'TimeSeriesSplit(n_splits=%i, test_size=%i, gap=%i, max_train_size=%s)',
    (folds, h, gap, maxTrain, c) => {
      const mine = timeSeriesSplit(SERIES.length, folds, h, gap, maxTrain ?? undefined);
      expect(mine.map((f) => [f.train, f.test])).toEqual(c.splits);
      for (const m of ['naive', 'seasonal', 'interp'] as const) {
        mine.forEach((fold, i) => expect(foldMae(SERIES, m, fold)).toBeCloseTo(c.mae[m][i], 9));
      }
    },
  );

  it('interpolation is flat beyond the last training day, like numpy.interp', () => {
    expect(forecast([1, 2, 3, 4, 5], 'interp', [0, 1, 2], [3, 4])).toEqual([3, 3]);
    expect(forecast([1, 9, 3], 'interp', [0, 2], [1])).toEqual([2]);
  });

  it('shuffled k-fold puts every day in exactly one test fold', () => {
    const folds = shuffledKFold(SERIES.length, 5, 3);
    const all = folds.flatMap((f) => f.test).sort((a, b) => a - b);
    expect(all).toEqual(SERIES.map((_, i) => i));
    expect(folds.map((f) => f.test.length)).toEqual([26, 25, 25, 25, 25]);
    folds.forEach((f) => expect(f.train.length + f.test.length).toBe(SERIES.length));
  });

  it('random folds flatter the leaky model and reverse the honest ranking', () => {
    const avg = (folds: ReturnType<typeof timeSeriesSplit>, m: 'naive' | 'seasonal' | 'interp') =>
      folds.reduce((s, f) => s + foldMae(SERIES, m, f), 0) / folds.length;
    const shuffled = shuffledKFold(SERIES.length, 5, 3);
    const forward = timeSeriesSplit(SERIES.length, 5, 7);
    expect(avg(shuffled, 'interp')).toBeLessThan(avg(shuffled, 'naive'));
    expect(avg(shuffled, 'interp')).toBeLessThan(avg(shuffled, 'seasonal'));
    expect(avg(forward, 'seasonal')).toBeLessThan(avg(forward, 'interp') - 1);
    expect(avg(forward, 'interp')).toBeCloseTo(avg(forward, 'naive'), 9);
  });
});
