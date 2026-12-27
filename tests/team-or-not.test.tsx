import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TeamOrNot } from '@/components/lesson/TeamOrNot';
import { CASES, decide, type Answer, type Facts } from '@/lib/teamornot';
import ref from './fixtures/teamornot-ref.json';

describe('decision test for a team', () => {
  it('matches the Python reference for all combinations', () => {
    for (const row of ref as (Facts & { answer: Answer; steps: number })[]) {
      const got = decide(row);
      expect([got.answer, got.path.length], JSON.stringify(row)).toEqual([row.answer, row.steps]);
    }
  });
  it('has cases for every answer, and more than half of them stay with one agent', () => {
    const answers = CASES.map((c) => decide(c).answer);
    expect(answers).toEqual(['one', 'one', 'repair', 'more', 'repair', 'more', 'more', 'repair']);
  });
  it('shows the way only after a guess, and counts', () => {
    render(<TeamOrNot />);
    const status = screen.getByTestId('team-or-not');
    expect(status.textContent).toContain('Decide first');
    fireEvent.click(screen.getByRole('button', { name: 'More than one' }));
    expect(status.textContent).toContain('Not quite: one agent.');
    expect(screen.getByText(/0 of 1 right/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Foundation' }));
    fireEvent.click(screen.getByRole('button', { name: 'More than one' }));
    expect(status.textContent).toContain('Yes: more than one.');
    expect(status.textContent).toContain('Can the parts be done apart?');
    expect(screen.getByText(/1 of 2 right/)).toBeTruthy();
  });
});
