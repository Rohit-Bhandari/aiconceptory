import { describe, expect, it } from 'vitest';
import { centralDiff, forwardDiff, FUNCTIONS } from '@/lib/derivatives';

// Reference values computed in Python (NumPy 2.2 and PyTorch 2.14).
describe('derivatives', () => {
  it('gives exact derivatives that match the analytic formulas', () => {
    expect(FUNCTIONS.cubic.df(1.2)).toBeCloseTo(1.32, 12);
    expect(FUNCTIONS.sigmoid.df(0.5)).toBeCloseTo(0.2350037122015945, 12);
    expect(FUNCTIONS.sin.df(1)).toBeCloseTo(0.5403023058681398, 12);
    expect(FUNCTIONS.square.df(-1.5)).toBe(-3);
  });

  it('matches the Python finite differences for x³ − 3x at 1.2', () => {
    const f = FUNCTIONS.cubic.f;
    expect(forwardDiff(f, 1.2, 0.1)).toBeCloseTo(1.69, 9);
    expect(centralDiff(f, 1.2, 0.1)).toBeCloseTo(1.33, 9);
    expect(forwardDiff(f, 1.2, 0.01)).toBeCloseTo(1.3561, 9);
    expect(centralDiff(f, 1.2, 0.01)).toBeCloseTo(1.3201, 9);
  });

  it('shows the central difference error shrinking like h² and the forward one like h', () => {
    const { f, df } = FUNCTIONS.sin;
    const exact = df(1)!;
    const c1 = Math.abs(centralDiff(f, 1, 0.1) - exact);
    const c2 = Math.abs(centralDiff(f, 1, 0.01) - exact);
    const f1 = Math.abs(forwardDiff(f, 1, 0.1) - exact);
    const f2 = Math.abs(forwardDiff(f, 1, 0.01) - exact);
    expect(c1 / c2).toBeGreaterThan(90); // about 100 when h shrinks 10 times
    expect(f1 / f2).toBeGreaterThan(8); // about 10
    expect(f1 / f2).toBeLessThan(12);
  });

  it('has no derivative for ReLU at 0, and the usual one either side', () => {
    expect(FUNCTIONS.relu.df(0)).toBeNull();
    expect(FUNCTIONS.relu.df(2)).toBe(1);
    expect(FUNCTIONS.relu.df(-1)).toBe(0);
    // A central difference straddling the kink averages the two slopes.
    expect(centralDiff(FUNCTIONS.relu.f, 0, 0.1)).toBeCloseTo(0.5, 12);
  });

  it('never lets the sigmoid slope go above 0.25', () => {
    for (let x = -6; x <= 6; x += 0.25) expect(FUNCTIONS.sigmoid.df(x)!).toBeLessThanOrEqual(0.25);
    expect(FUNCTIONS.sigmoid.df(0)).toBe(0.25);
  });
});
