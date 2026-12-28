import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { WhichShips } from '@/components/lesson/WhichShips';
import { ship, type Guard, type Main } from '@/lib/whichships';
import ref from './fixtures/whichships-ref.json';

describe('which version ships', () => {
  it('agrees with the reference in Python', () => {
    expect(ref).toHaveLength(64);
    for (const r of ref) expect(ship(r.main as Main, r.guards as Guard[]).winner.id).toBe(r.winner);
  });
  it('a better main number needs fewer guardrails', () => {
    render(<WhichShips />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('Loud covers');
    fireEvent.click(screen.getByLabelText('books finished'));
    expect(verdict()).toContain('The big model');
    fireEvent.click(screen.getByLabelText(/waiting time/));
    expect(verdict()).toContain('Fits the evening');
    expect(verdict()).toContain('one guardrail');
  });
});
