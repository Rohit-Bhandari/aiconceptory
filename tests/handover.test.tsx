import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { HandoverDesk } from '@/components/lesson/HandoverDesk';
import { GROUPS, TOPICS, TOTAL, cheapest, outcome } from '@/lib/handover';
import reference from './fixtures/handover-ref.json';

afterEach(cleanup);

describe('handover', () => {
  it('matches the Python reference for every topic and limit', () => {
    for (const [damage, limit, machine, wrong, cost] of reference as number[][]) {
      const o = outcome(limit, damage);
      expect(o.machine).toBe(machine);
      expect(o.wrong).toBeCloseTo(wrong, 8);
      expect(o.cost).toBeCloseTo(cost, 6);
    }
    expect(GROUPS.reduce((s, g) => s + g.count, 0)).toBe(TOTAL);
  });

  it('allows everything for opening hours and almost nothing for contracts', () => {
    expect(TOPICS.map((t) => cheapest(t.damage))).toEqual([0, 70, 90]);
  });
});

describe('HandoverDesk', () => {
  it('leads to the cheapest limit', () => {
    render(<HandoverDesk />);
    const status = screen.getByTestId('handover-desk');
    expect(status.textContent).toContain('Be more careful.');
    fireEvent.change(screen.getByRole('slider'), { target: { value: '70' } });
    expect(status.textContent).toContain('Machine: 450 of 1000');
    expect(status.textContent).toContain('4,410 dollars');
    expect(status.textContent).toContain('This is the cheapest limit');
    fireEvent.click(screen.getByText(/Opening hours/));
    expect(status.textContent).toContain('You can allow more.');
    fireEvent.change(screen.getByRole('slider'), { target: { value: '100' } });
    expect(screen.getByText('never')).toBeTruthy();
    expect(status.textContent).toContain('6,000 dollars');
  });
});
