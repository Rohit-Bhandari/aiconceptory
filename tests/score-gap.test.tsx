// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ScoreGap } from '@/components/lesson/ScoreGap';
import { compare, normalCdf, wilson } from '@/lib/score-gap';
import ref from './fixtures/score-gap-ref.json';

// Reference: statsmodels (Wilson interval, two-proportion z-test, Wald interval for the gap, McNemar without correction).
afterEach(cleanup);

describe('score gaps match statsmodels', () => {
  it('for separate question sets', () => {
    for (const g of ref.gaps) {
      const r = compare(g.x / g.n, g.y / g.n, g.n);
      expect(r.low).toBeCloseTo(g.low, 6);
      expect(r.high).toBeCloseTo(g.high, 6);
      expect(r.luck).toBeCloseTo(g.p, 5);
      const w = wilson(g.x / g.n, g.n);
      expect(w[0]).toBeCloseTo(g.wilson[0], 6);
      expect(w[1]).toBeCloseTo(g.wilson[1], 6);
    }
  });
  it('for the same questions', () => {
    for (const { both, b, c, none, p } of ref.pairs) {
      const n = both + b + c + none;
      expect(compare((both + b) / n, (both + c) / n, n, (b + c) / n).luck).toBeCloseTo(p, 5);
    }
  });
  it('knows the normal distribution', () => {
    expect(normalCdf(0)).toBeCloseTo(0.5, 6);
    expect(normalCdf(1.959964)).toBeCloseTo(0.975, 6);
    expect(normalCdf(-1)).toBeCloseTo(0.158655, 6);
  });
  it('handles equal scores, and the needed size agrees with the interval', () => {
    expect(compare(0.7, 0.7, 100)).toMatchObject({ luck: 1, needed: Infinity });
    const { needed } = compare(0.7, 0.73, 198);
    expect(compare(0.7, 0.73, needed).low).toBeGreaterThanOrEqual(0);
    expect(compare(0.7, 0.73, needed - 5).low).toBeLessThan(0);
  });
});

describe('ScoreGap', () => {
  const text = () => screen.getByTestId('score-gap').textContent!;
  it('changes its verdict with the test and the view', () => {
    render(<ScoreGap />);
    expect(text()).toContain('Could be luck');
    expect(text()).toContain('A gets 139 right (70.2%)');
    fireEvent.click(screen.getByRole('button', { name: 'MMLU' }));
    expect(text()).toContain('More than luck');
    fireEvent.click(screen.getByRole('button', { name: 'GSM8K' }));
    const wide = text();
    fireEvent.click(screen.getByRole('checkbox'));
    expect(text()).toContain('More than luck');
    expect(text()).not.toBe(wide);
    expect(wide).toContain('Could be luck');
  });
  it('never claims a win for 30 questions and a small gap', () => {
    render(<ScoreGap />);
    fireEvent.click(screen.getByRole('button', { name: 'AIME' }));
    for (let e = 1; e <= 10; e++) {
      fireEvent.change(screen.getAllByRole('slider')[1], { target: { value: String(e) } });
      expect(text()).toContain('Could be luck');
      expect(text()).not.toMatch(/NaN|Infinity/);
    }
  });
});
