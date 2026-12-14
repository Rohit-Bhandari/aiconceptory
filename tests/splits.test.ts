import { describe, expect, it } from 'vitest';
import { foldLeaks, groupKFold, kfold, makeFolds, SPLIT_CUSTOMERS, timeSeriesSplit } from '@/lib/splits';

// Expected test indices come from scikit-learn 1.7.2: KFold(k), TimeSeriesSplit(k), GroupKFold(k)
// on the same 24 rows and customer labels.
const SK = {
  kfold: {
    3: [[0, 1, 2, 3, 4, 5, 6, 7], [8, 9, 10, 11, 12, 13, 14, 15], [16, 17, 18, 19, 20, 21, 22, 23]],
    5: [[0, 1, 2, 3, 4], [5, 6, 7, 8, 9], [10, 11, 12, 13, 14], [15, 16, 17, 18, 19], [20, 21, 22, 23]],
  },
  time: {
    3: [[6, 7, 8, 9, 10, 11], [12, 13, 14, 15, 16, 17], [18, 19, 20, 21, 22, 23]],
    5: [[4, 5, 6, 7], [8, 9, 10, 11], [12, 13, 14, 15], [16, 17, 18, 19], [20, 21, 22, 23]],
  },
  group: {
    2: [[0, 2, 5, 6, 7, 10, 13, 15, 17, 18, 21, 22], [1, 3, 4, 8, 9, 11, 12, 14, 16, 19, 20, 23]],
    3: [[0, 2, 6, 10, 11, 13, 17, 21], [1, 4, 7, 8, 12, 16, 18, 19], [3, 5, 9, 14, 15, 20, 22, 23]],
    4: [[0, 2, 6, 10, 13, 17, 21], [1, 4, 8, 12, 16, 19], [3, 9, 11, 14, 20, 23], [5, 7, 15, 18, 22]],
    5: [[0, 2, 6, 10, 13, 17, 21], [1, 4, 8, 12, 16, 19], [3, 9, 14, 20, 23], [5, 15, 22], [7, 11, 18]],
  },
};

describe('fold assignment matches scikit-learn', () => {
  it('KFold', () => {
    expect(kfold(24, 3).map((f) => f.test)).toEqual(SK.kfold[3]);
    expect(kfold(24, 5).map((f) => f.test)).toEqual(SK.kfold[5]);
  });
  it('TimeSeriesSplit trains on everything before the test block', () => {
    const folds = timeSeriesSplit(24, 3);
    expect(folds.map((f) => f.test)).toEqual(SK.time[3]);
    expect(folds[0].train).toEqual([0, 1, 2, 3, 4, 5]);
    expect(timeSeriesSplit(24, 5).map((f) => f.test)).toEqual(SK.time[5]);
  });
  it('GroupKFold', () => {
    for (const k of [2, 3, 4, 5] as const) expect(groupKFold(SPLIT_CUSTOMERS, k).map((f) => f.test)).toEqual(SK.group[k]);
  });
  it('every row is tested exactly once in KFold and GroupKFold', () => {
    for (const scheme of ['kfold', 'group'] as const) {
      const tested = makeFolds(scheme, 4).flatMap((f) => f.test).sort((a, b) => a - b);
      expect(tested).toEqual(Array.from({ length: 24 }, (_, i) => i));
    }
  });
});

describe('foldLeaks', () => {
  it('a time split never trains on the future', () => {
    for (const f of timeSeriesSplit(24, 4)) expect(foldLeaks(f).future).toBe(0);
  });
  it('plain K-fold trains on the future and shares customers', () => {
    const first = kfold(24, 4)[0];
    expect(foldLeaks(first)).toEqual({ future: 6, shared: 4 });
  });
  it('GroupKFold never shares a customer', () => {
    for (const f of groupKFold(SPLIT_CUSTOMERS, 3)) expect(foldLeaks(f).shared).toBe(0);
  });
});
