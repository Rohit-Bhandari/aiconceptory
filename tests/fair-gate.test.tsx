import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FairGate } from '@/components/lesson/FairGate';
import { passes, type Rule } from '@/lib/fairgate';
import ref from './fixtures/fairgate-ref.json';

describe('fair gate', () => {
  it('agrees with the reference in Python', () => {
    for (const r of ref) expect(passes(r.rule as Rule, r.n, r.good)).toBeCloseTo(r.passes, 9);
  });
  it('shows a useless, an unfair, a weak and a usable exam', () => {
    render(<FairGate />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('Useless');
    fireEvent.click(screen.getByLabelText('Every text must be good'));
    expect(verdict()).toContain('coin toss');
    fireEvent.click(screen.getByLabelText(/At least 90%/));
    expect(verdict()).toContain('Take more photos');
    fireEvent.click(screen.getByLabelText('200'));
    expect(verdict()).toContain('A usable exam');
  });
});
