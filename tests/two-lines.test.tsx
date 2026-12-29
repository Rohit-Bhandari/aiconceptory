import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TwoLines } from '@/components/lesson/TwoLines';
import { shift, type Belief } from '@/lib/twolines';
import ref from './fixtures/twolines-ref.json';

describe('two lines', () => {
  it('agrees with the reference in Python', () => {
    expect(ref).toHaveLength(216);
    for (const [r, t, jan, belief, checks, missed, stops, cost] of ref as [number, number, boolean, Belief, number, number, number, number][]) {
      const got = shift(r, t, jan, belief);
      expect(got.checks).toBeCloseTo(checks, 5);
      expect(got.missed).toBeCloseTo(missed, 6);
      expect(got.stops).toBeCloseTo(stops, 6);
      expect(got.cost).toBeCloseTo(cost, 4);
    }
  });
  it('needs honest scores, and other lines in January', () => {
    render(<TwoLines />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('Too much for one person');
    fireEvent.click(screen.getByLabelText(/this month/));
    expect(verdict()).toContain('does not get any cheaper');
    fireEvent.click(screen.getByLabelText(/January/));
    expect(verdict()).toContain('Too much for one person');
    fireEvent.change(screen.getByLabelText('A person looks from'), { target: { value: '2' } });
    expect(verdict()).toContain('does not get any cheaper');
  });
});
