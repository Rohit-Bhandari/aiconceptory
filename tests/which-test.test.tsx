import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { WhichTest } from '@/components/lesson/WhichTest';
import { result, type Change, type Design } from '@/lib/whichtest';
import ref from './fixtures/whichtest-ref.json';

describe('which test', () => {
  it('agrees with the reference in Python', () => {
    expect(ref).toHaveLength(144);
    for (const [c, d, w, low, high, v] of ref as [Change, Design, number, number | null, number, string][]) {
      const r = result(c, d, w);
      if (low === null) expect(r).toBeNull();
      else {
        expect(r!.low).toBeCloseTo(low, 9);
        expect(r!.high).toBeCloseTo(high, 9);
        expect(r!.verdict).toBe(v);
      }
    }
  });
  it('shows a convincing wrong result', () => {
    render(<WhichTest />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('clear win');
    fireEvent.click(screen.getByText('Uncover the truth'));
    expect(verdict()).toContain('convincing, and wrong');
    fireEvent.click(screen.getByLabelText(/mixed list/));
    expect(verdict()).toContain('only trust the direction');
    fireEvent.click(screen.getByLabelText(/Lower fee/));
    expect(verdict()).toContain('Not possible');
    fireEvent.click(screen.getByLabelText(/some cities/));
    fireEvent.change(screen.getByLabelText('Weeks'), { target: { value: '8' } });
    fireEvent.click(screen.getByText('Uncover the truth'));
    expect(verdict()).toContain('tells the truth');
  });
});
