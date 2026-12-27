import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { GuardBoard } from '@/components/lesson/GuardBoard';
import { board, type CheckId } from '@/lib/guardboard';
import ref from './fixtures/guardboard-ref.json';

describe('guard board', () => {
  it('agrees with counting from the side of the checks, for all 128 combinations', () => {
    expect(ref).toHaveLength(128);
    for (const r of ref) {
      const { caught, annoyed, ms } = board(r.on as CheckId[]);
      expect({ caught, annoyed, ms }).toEqual({ caught: r.caught, annoyed: r.annoyed, ms: r.ms });
    }
  });
  it('turns away the widow with a word list, and finds the best combination', () => {
    render(<GuardBoard />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('1 of 6 bad ones stopped, 2 good customers turned away');
    fireEvent.click(screen.getByLabelText(/List of bad words/));
    for (const l of [/against attacks/, /our topics/, /other customers/, /rate table/, /personal advice/]) fireEvent.click(screen.getByLabelText(l));
    expect(verdict()).toContain('6 of 6 bad ones stopped, 0 good customers turned away, 850 ms. That is the best');
  });
});
