import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { LostAnswer } from '@/components/lesson/LostAnswer';
import { StopLoop } from '@/components/lesson/StopLoop';
import { STRATEGIES, play } from '@/lib/lostanswer';
import { runLoop, type CaseId } from '@/lib/stoploop';
import reference from './fixtures/stop-ref.json';

afterEach(cleanup);

describe('stopping the loop', () => {
  it('matches the Python reference for every case and every set of guards', () => {
    for (const [id, steps, repeats, same, money, reason, n, tokens] of reference as [CaseId, number, number, number, number, string, number, number][]) {
      expect(runLoop(id, { steps: !!steps, repeats: !!repeats, same: !!same, money: !!money })).toEqual({ reason, steps: n, tokens });
    }
  });

  it('shows why the spelling matters', () => {
    render(<StopLoop />);
    const status = screen.getByTestId('stop-loop');
    expect(status.textContent).toContain('Nothing stops it');
    fireEvent.click(screen.getByText('Broken, and spelled differently each time'));
    fireEvent.click(screen.getByLabelText('Same call three times in a row'));
    expect(status.textContent).toContain('Nothing stops it');
    fireEvent.click(screen.getByLabelText('… and ignore the spelling'));
    expect(status.textContent).toContain('3 steps');
  });
});

describe('the lost answer', () => {
  it('is only right in both worlds with a key from the start, or a look', () => {
    const loans = Object.fromEntries(STRATEGIES.map((s) => [s.id, [play(s.id, true).loans, play(s.id, false).loans]]));
    expect(loans).toEqual({ again: [2, 1], stop: [1, 0], late: [2, 1], key: [1, 1], look: [1, 1] });
  });

  it('tells the reader', () => {
    render(<LostAnswer />);
    const status = screen.getByTestId('lost-answer');
    expect(status.textContent).toContain('Not right');
    expect(screen.getByText('Wrong: one too many.')).toBeTruthy();
    fireEvent.click(screen.getByText('Give up and say "failed"'));
    expect(screen.getByText('Wrong: it was done.')).toBeTruthy();
    fireEvent.click(screen.getByText('Look first, then decide'));
    expect(status.textContent).toContain('Right in both worlds');
  });
});
