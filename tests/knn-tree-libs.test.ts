import { describe, expect, it } from 'vitest';
import { MOONS_TEST, MOONS_TRAIN } from '@/lib/moons-data';
import { knnAccuracy } from '@/lib/knn';
import { accuracy, bestSplit, countLeaves, forestProba, gini, growForest, growTree, treeProba } from '@/lib/tree';

// Reference values from scikit-learn 1.7.2 (KNeighborsClassifier with algorithm="brute", DecisionTreeClassifier).
describe('k-NN', () => {
  it.each([
    [1, 1.0, 0.8125],
    [3, 0.91, 0.835],
    [5, 0.88, 0.85],
    [15, 0.87, 0.86],
    [45, 0.84, 0.8325],
  ])('k = %i matches scikit-learn', (k, train, test) => {
    expect(knnAccuracy(MOONS_TRAIN, MOONS_TRAIN, k)).toBeCloseTo(train, 10);
    expect(knnAccuracy(MOONS_TRAIN, MOONS_TEST, k)).toBeCloseTo(test, 10);
  });

  it('gets worse when one feature is in larger units', () => {
    expect(knnAccuracy(MOONS_TRAIN, MOONS_TEST, 15, 20)).toBeCloseTo(0.7725, 10);
  });
});

describe('decision tree', () => {
  it('computes Gini impurity', () => {
    expect(gini(10, 5)).toBeCloseTo(0.5, 12);
    expect(gini(4, 1)).toBeCloseTo(0.375, 12);
    expect(gini(7, 0)).toBe(0);
  });

  it('finds the same root split as scikit-learn', () => {
    const s = bestSplit(MOONS_TRAIN, MOONS_TRAIN.map(() => 1), [0, 1])!;
    expect(s.feature).toBe(1);
    expect(s.threshold).toBeCloseTo(4.233, 6);
    expect(s.impurity).toBeCloseTo((38 * 0.2285318559556787 + 62 * 0.39802289281997916) / 100, 10);
  });

  it.each([
    [1, 0.78, 0.74, 2],
    [2, 0.88, 0.8425, 4],
    [4, 0.91, 0.825, 9],
    [6, 0.96, 0.7825, 15],
    [50, 1.0, 0.8075, 19],
  ])('depth %i matches scikit-learn', (depth, train, test, leaves) => {
    const t = growTree(MOONS_TRAIN, undefined, { maxDepth: depth });
    const p = (a: number, b: number) => treeProba(t, a, b);
    expect(accuracy(p, MOONS_TRAIN)).toBeCloseTo(train, 10);
    expect(accuracy(p, MOONS_TEST)).toBeCloseTo(test, 10);
    expect(countLeaves(t)).toBe(leaves);
  });

  it('a forest of full-depth trees beats one full-depth tree on new data', () => {
    const f = growForest(MOONS_TRAIN, 50, 50, 1);
    const p = (a: number, b: number) => forestProba(f, a, b);
    const tree = growTree(MOONS_TRAIN, undefined, { maxDepth: 50 });
    expect(accuracy(p, MOONS_TEST)).toBeGreaterThan(accuracy((a, b) => treeProba(tree, a, b), MOONS_TEST) + 0.02);
  });
});
