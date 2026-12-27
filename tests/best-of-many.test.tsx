import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BestOfMany } from '@/components/lesson/BestOfMany';
import { bestOfMany } from '@/lib/bestofmany';
import ref from './fixtures/bestofmany-ref.json';

describe('best of many', () => {
  it('agrees with an independent simulation in Python', () => {
    for (const r of ref) {
      const { seen, found } = bestOfMany(r.k, r.n, r.one);
      expect(Math.abs(seen - r.seen)).toBeLessThan(0.001);
      if (r.one) expect(Math.abs(found - r.found)).toBeLessThan(0.007);
    }
  });
  it('shows how the winner looks better with every try, although nothing is better', () => {
    render(<BestOfMany />);
    const text = (id: string) => screen.getByTestId(id).textContent;
    expect([text('seen'), text('real')]).toEqual(['80.0%', '80.0%']);
    fireEvent.click(screen.getByLabelText('20'));
    expect(parseFloat(text('seen')!)).toBeGreaterThan(88);
    expect(text('real')).toBe('80.0%');
    fireEvent.click(screen.getByLabelText('1,000'));
    expect(parseFloat(text('seen')!)).toBeLessThan(83);
    fireEvent.click(screen.getByLabelText(/really better/));
    expect(text('verdict')).toMatch(/wins in 9\d% of the cases/);
  });
});
