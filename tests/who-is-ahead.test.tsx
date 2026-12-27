import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { WhoIsAhead } from '@/components/lesson/WhoIsAhead';
import { ENTRIES, compare } from '@/lib/whoisahead';
import ref from './fixtures/whoisahead-ref.json';

describe('who is ahead', () => {
  it('has the numbers of the ranking and agrees with an exact calculation for all pairs', () => {
    expect(ENTRIES.map((e) => [e.model, e.agent, e.solved.toFixed(1), e.pm.toFixed(1), e.cost.toFixed(1)])).toEqual(ref.rows);
    expect(ref.pairs).toHaveLength(28);
    for (const [i, j, gap, range, clear, costs] of ref.pairs as [number, number, number, number, boolean, number][]) {
      const r = compare(ENTRIES[i], ENTRIES[j]);
      expect(r.gap).toBeCloseTo(gap, 6);
      expect(r.range).toBeCloseTo(range, 0);
      expect(r.clear, `${i} ${j}`).toBe(clear);
      expect(r.costs).toBeCloseTo(costs, 6);
    }
  });
  it('sees no winner among the first four, but a difference in cost', () => {
    render(<WhoIsAhead />);
    const text = () => screen.getByTestId('verdict').textContent;
    expect(text()).toContain('Difference: 2.1 points ± 3.1. No clear winner.');
    expect(text()).toContain('Opus 5.6 costs about 2.2 times as much.');
    fireEvent.change(screen.getByRole('combobox', { name: /Second/ }), { target: { value: '7' } });
    expect(text()).toContain('Opus 5.6 is ahead.');
    expect(text()).toContain('about 37 times');
    fireEvent.change(screen.getByRole('combobox', { name: /Second/ }), { target: { value: '1' } });
    expect(text()).toBe('Choose two different rows.');
  });
});
