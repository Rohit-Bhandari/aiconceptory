import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DogWalks } from '@/components/lesson/DogWalks';
import { season, type Learn } from '@/lib/dogwalks';
import ref from './fixtures/dogwalks-ref.json';

describe('dog walks', () => {
  it('agrees with the reference in Python', () => {
    expect(ref).toHaveLength(40);
    for (const [learn, x, turns, order, total, busiest, best] of ref as [Learn, number, boolean, number[], number, number, number][]) {
      const r = season(learn, x, turns);
      expect(r.order).toEqual(order);
      expect(r.total).toBeCloseTo(total, 6);
      expect(r.busiest).toBeCloseTo(busiest, 9);
      expect(r.best).toBe(best);
    }
  });
  it('needs learning, some chance and taking turns', () => {
    render(<DogWalks />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('Nobody ever hears');
    fireEvent.click(screen.getByLabelText('5%'));
    fireEvent.click(screen.getByLabelText('taken, per time shown'));
    expect(verdict()).toContain('stuck behind');
    fireEvent.click(screen.getByLabelText(/really looked at/));
    expect(verdict()).toContain('everybody goes there');
    fireEvent.click(screen.getByRole('checkbox'));
    expect(verdict()).toContain('nobody is trampling');
  });
});
