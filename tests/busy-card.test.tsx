import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BusyCard } from '@/components/lesson/BusyCard';
import { breakEven, own, provider, type Shape } from '@/lib/busycard';
import ref from './fixtures/busycard-ref.json';

describe('busy card', () => {
  it('agrees with the reference in Python', () => {
    for (const r of ref.rows) {
      const mine = own(r.perDay, r.shape as Shape, r.people);
      expect(mine.cards).toBe(r.cards);
      expect(mine.busy).toBeCloseTo(r.busy, 9);
      expect(mine.dollars).toBeCloseTo(r.own, 6);
      expect(provider(r.perDay, r.shape as Shape)).toBeCloseTo(r.provider, 6);
    }
    expect(breakEven()).toBeCloseTo(ref.breakEven, 9);
  });
  it('changes the winner with the shape of the day', () => {
    render(<BusyCard />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('The provider is cheaper.');
    fireEvent.click(screen.getByLabelText('300,000'));
    expect(verdict()).toContain('The provider is cheaper.');
    fireEvent.click(screen.getByLabelText(/Evenly/));
    expect(verdict()).toContain('Your own cards are cheaper.');
    fireEvent.click(screen.getByLabelText(/Count the work/));
    expect(verdict()).toContain('The provider is cheaper.');
    fireEvent.click(screen.getByLabelText(/Everything at night/));
    expect(verdict()).toContain('Your own cards are cheaper.');
  });
});
