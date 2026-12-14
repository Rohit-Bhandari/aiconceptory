import { describe, expect, it } from 'vitest';
import { crossEntropy, entropy, kl, normalize } from '@/lib/info';

// Reference values from scipy.stats.entropy (SciPy 1.15).
const p = [0.5, 0.25, 0.125, 0.125];
const u = [0.25, 0.25, 0.25, 0.25];
const r = [0.7, 0.1, 0.1, 0.1];

describe('information theory', () => {
  it('matches SciPy for entropy', () => {
    expect(entropy(p)).toBeCloseTo(1.75, 12);
    expect(entropy(u)).toBeCloseTo(2, 12);
    expect(entropy(r)).toBeCloseTo(1.3567796494470397, 12);
    expect(entropy([1, 0, 0, 0])).toBe(0);
  });

  it('matches SciPy for KL in both directions, which differ', () => {
    expect(kl(p, r)).toBeCloseTo(0.16825063385856004, 12);
    expect(kl(r, p)).toBeCloseTo(0.14322035055296065, 12);
    expect(kl(p, r, Math.E)).toBeCloseTo(0.11662245248648456, 12);
  });

  it('obeys H(p, q) = H(p) + KL(p ‖ q)', () => {
    expect(crossEntropy(p, r)).toBeCloseTo(1.91825063385856, 12);
    expect(crossEntropy(p, r)).toBeCloseTo(entropy(p) + kl(p, r), 12);
    expect(kl(p, p)).toBe(0);
  });

  it('is infinite when the model rules out something that happens', () => {
    expect(kl(p, [0.6, 0.25, 0.15, 0])).toBe(Infinity);
    expect(crossEntropy(p, [0.6, 0.25, 0.15, 0])).toBe(Infinity);
    // ...but not the other way round: outcomes p never produces cost nothing.
    expect(Number.isFinite(kl([0.6, 0.25, 0.15, 0], p))).toBe(true);
  });

  it('gives −log q(true class) for a one-hot label', () => {
    expect(crossEntropy([1, 0, 0, 0], r)).toBeCloseTo(-Math.log2(0.7), 12);
  });

  it('normalises weights', () => {
    expect(normalize([2, 1, 1])).toEqual([0.5, 0.25, 0.25]);
    expect(normalize([0, 0])).toEqual([0.5, 0.5]);
  });
});
