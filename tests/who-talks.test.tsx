import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { WhoTalks } from '@/components/lesson/WhoTalks';
import { play, total, waits, type Topic, type Way } from '@/lib/whotalks';
import ref from './fixtures/whotalks-ref.json';

describe('who talks to the customer', () => {
  it('matches the Python formulas for every conversation of up to three messages', () => {
    for (const row of ref as { way: Way; turns: Topic[][]; calls: number; wait: number }[]) {
      const got = play(row.way, row.turns);
      expect([total(got), waits(got)], JSON.stringify(row)).toEqual([row.calls, row.wait]);
    }
  });
  it('agrees with the counts that LangChain published for one and for repeated requests', () => {
    const calls = (way: Way, turns: Topic[][]) => total(play(way, turns));
    expect((['supervisor', 'handoff', 'router'] as Way[]).map((w) => calls(w, [['course']]))).toEqual([4, 3, 3]);
    expect((['supervisor', 'handoff', 'router'] as Way[]).map((w) => calls(w, [['course'], ['course']]))).toEqual([8, 5, 6]);
  });
  it('answers the customer exactly once per message', () => {
    for (const row of ref as { way: Way; turns: Topic[][] }[]) for (const t of play(row.way, row.turns)) expect(t.calls.filter((c) => c.toCustomer)).toHaveLength(1);
  });
  it('shows the chosen conversation', () => {
    render(<WhoTalks />);
    fireEvent.click(screen.getByRole('button', { name: 'Two at once' }));
    fireEvent.click(screen.getByRole('button', { name: 'Handoff' }));
    expect(screen.getByText(/hands over to Invoices/)).toBeTruthy();
    expect(screen.getByTestId('row-handoff').textContent).toBe('Handoff55');
    expect(screen.getByTestId('row-supervisor').textContent).toBe('Supervisor64');
  });
});
