import { describe, expect, it } from 'vitest';
import { normCdf, normInv, sampleSizePerGroup, seeded, simulatePeeking, twoPropPValue } from '@/lib/stats';

// Reference values from SciPy 1.15 and statsmodels.
describe('normal helpers', () => {
  it('match scipy.stats.norm', () => {
    expect(normCdf(0)).toBeCloseTo(0.5, 7);
    expect(normCdf(1.96)).toBeCloseTo(0.9750021048517795, 6);
    expect(normCdf(-1.2)).toBeCloseTo(0.11506967022170822, 6);
    expect(normInv(0.975)).toBeCloseTo(1.959963984540054, 7);
    expect(normInv(0.8)).toBeCloseTo(0.8416212335729143, 7);
    expect(normInv(0.01)).toBeCloseTo(-2.3263478740408408, 7);
  });
});

describe('A/B testing', () => {
  it('gives the same sample sizes as the textbook formula in SciPy', () => {
    expect(sampleSizePerGroup(0.1, 0.11)).toBe(14751);
    expect(sampleSizePerGroup(0.1, 0.12)).toBe(3841);
    expect(sampleSizePerGroup(0.05, 0.055, 0.05, 0.9)).toBe(41813);
    expect(sampleSizePerGroup(0.2, 0.22, 0.01, 0.8)).toBe(9687);
  });

  it('is within 0.1% of statsmodels, which uses a slightly different effect size', () => {
    expect(Math.abs(sampleSizePerGroup(0.1, 0.11) - 14744.1) / 14744.1).toBeLessThan(0.001);
  });

  it('halving the effect needs about four times the users', () => {
    const ratio = sampleSizePerGroup(0.1, 0.105) / sampleSizePerGroup(0.1, 0.11);
    expect(ratio).toBeGreaterThan(3.8);
    expect(ratio).toBeLessThan(4.1);
  });

  it('matches statsmodels proportions_ztest', () => {
    expect(twoPropPValue(100, 1000, 130, 1000)).toBeCloseTo(0.03548845046647471, 5);
  });
});

describe('peeking simulation', () => {
  it('is repeatable with a seed', () => {
    expect(seeded(1)()).toBe(seeded(1)());
    expect(simulatePeeking({ experiments: 200 })).toEqual(simulatePeeking({ experiments: 200 }));
  });

  it('keeps about 5% false positives when testing once, but inflates them when peeking', () => {
    const r = simulatePeeking({ experiments: 4000, looks: 20 });
    expect(r.once).toBeGreaterThan(0.035);
    expect(r.once).toBeLessThan(0.065);
    expect(r.peeking).toBeGreaterThan(0.18);
    const one = simulatePeeking({ experiments: 4000, looks: 1 });
    expect(one.peeking).toBe(one.once);
  });
});
