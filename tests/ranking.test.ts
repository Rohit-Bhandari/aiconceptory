import { describe, expect, it } from 'vitest';
import { averagePrecision, dcg, ndcg, precisionAtK, recallAtK, reciprocalRank } from '@/lib/ranking';

// Reference values from scikit-learn 1.7: dcg_score, ndcg_score (linear gain) and
// average_precision_score, with the shown order as descending scores.
const A = [3, 2, 0, 1, 0, 3, 0, 1];
const B = [0, 0, 0, 3, 0, 0, 0, 0];
const IDEAL = [3, 3, 2, 1, 1, 0, 0, 0];

describe('DCG and NDCG match scikit-learn', () => {
  it('mixed list', () => {
    expect(dcg(A, 3)).toBeCloseTo(4.26186, 5);
    expect(ndcg(A, 3)).toBeCloseTo(0.723233, 5);
    expect(dcg(A, 5)).toBeCloseTo(4.692536, 5);
    expect(ndcg(A, 5)).toBeCloseTo(0.699302, 5);
    expect(ndcg(A, 8)).toBeCloseTo(0.905564, 5);
  });
  it('one relevant item at position 4', () => {
    expect(ndcg(B, 3)).toBe(0);
    expect(dcg(B, 5)).toBeCloseTo(1.29203, 5);
    expect(ndcg(B, 5)).toBeCloseTo(0.430677, 5);
  });
  it('the ideal order scores 1', () => {
    expect(ndcg(IDEAL, 3)).toBeCloseTo(1, 10);
    expect(dcg(IDEAL, 5)).toBeCloseTo(6.710319, 5);
  });
  it('no relevant items gives 0, not NaN', () => {
    expect(ndcg([0, 0, 0], 3)).toBe(0);
  });
});

describe('binary metrics', () => {
  it('average precision matches scikit-learn', () => {
    expect(averagePrecision(A)).toBeCloseTo(0.808333, 5);
    expect(averagePrecision(B)).toBeCloseTo(0.25, 10);
    expect(averagePrecision(IDEAL)).toBeCloseTo(1, 10);
  });
  it('precision, recall and reciprocal rank', () => {
    expect(precisionAtK(A, 3)).toBeCloseTo(2 / 3, 10);
    expect(recallAtK(A, 3)).toBeCloseTo(2 / 5, 10);
    expect(reciprocalRank(B)).toBeCloseTo(0.25, 10);
    expect(reciprocalRank([0, 0])).toBe(0);
  });
});
