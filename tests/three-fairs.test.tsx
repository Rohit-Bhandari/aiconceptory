import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ThreeFairs } from '@/components/lesson/ThreeFairs';
import { fairs } from '@/lib/threefairs';
import ref from './fixtures/threefairs-ref.json';

describe('three fairs', () => {
  it('agrees with the normal distribution from Python', () => {
    expect(ref.length).toBeGreaterThan(20);
    for (const r of ref) {
      const rows = fairs(r.ta, r.tb);
      for (const row of rows) {
        expect(row.a).toBeCloseTo(r.a[row.id], 6);
        expect(row.b).toBeCloseTo(r.b[row.id], 6);
      }
      expect(rows.filter((x) => x.ok).map((x) => x.id)).toEqual(r.ok);
    }
  });
  it('never makes all three similar', () => {
    let best = 0;
    for (let a = 40; a <= 72; a++) for (let b = 40; b <= 72; b++) best = Math.max(best, fairs(a, b).filter((r) => r.ok).length);
    expect(best).toBe(2);
  });
  it('shows what one limit for all does, and what a second limit changes', () => {
    render(<ThreeFairs />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('1 of 3 are similar.');
    fireEvent.change(screen.getByLabelText('Limit for Villages'), { target: { value: '50' } });
    expect(verdict()).toContain('2 of 3 are similar. This is as good as it gets here.');
  });
});
