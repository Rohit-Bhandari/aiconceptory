import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { RetrainCost } from '@/components/lesson/RetrainCost';
import { compare } from '@/lib/retraincost';
import ref from './fixtures/retraincost-ref.json';

describe('retrain cost', () => {
  it('agrees with a day-by-day simulation in Python', () => {
    for (const r of ref) {
      const { hand, auto } = compare(r.run, r.drift);
      expect([hand.days, auto.days]).toEqual([r.hand[0], r.auto[0]]);
      expect(hand.total).toBeCloseTo(r.hand[1], 4);
      expect(auto.total).toBeCloseTo(r.auto[1], 4);
    }
  });
  it('advises against a pipeline for a stable model, and for one when it ages', () => {
    render(<RetrainCost />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('Stay with the manual way for now.');
    fireEvent.click(screen.getByLabelText('Quickly'));
    expect(verdict()).toContain('The pipeline pays off. Difference: 21,400 euros a year.');
  });
});
