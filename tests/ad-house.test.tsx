import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AdHouse } from '@/components/lesson/AdHouse';
import { auction } from '@/lib/adhouse';
import ref from './fixtures/adhouse-ref.json';

describe('ad house', () => {
  it('agrees with the reference in Python', () => {
    expect(ref).toHaveLength(160);
    for (const [all, bakery, thinned, floor, winner, price, income] of ref as [number, number, boolean, boolean, number, number, number][]) {
      const r = auction({ all, bakery, thinned, floor });
      expect(r.winner).toBe(winner);
      expect(r.price).toBeCloseTo(price, 9);
      expect(r.income).toBeCloseTo(income, 9);
    }
  });
  it('shows which mistakes matter', () => {
    render(<AdHouse />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    const move = (l: string, v: string) => fireEvent.change(screen.getByLabelText(l), { target: { value: v } });
    expect(verdict()).toContain('Everything is right');
    move('Mistake with everybody', '0');
    expect(verdict()).toContain('nothing happens');
    fireEvent.click(screen.getByLabelText(/Minimum/));
    expect(verdict()).toContain('stays empty');
    fireEvent.click(screen.getByLabelText(/Minimum/));
    move('Mistake with everybody', '4');
    move('Mistake only with the bakery', '3');
    expect(verdict()).toContain('pays too much');
    move('Mistake only with the bakery', '5');
    expect(verdict()).toContain('pays too little');
    move('Mistake only with the bakery', '4');
    fireEvent.click(screen.getByLabelText(/Learned with/));
    expect(verdict()).toContain('Law firm');
  });
});
