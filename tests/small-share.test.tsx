import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SmallShare } from '@/components/lesson/SmallShare';
import { harmed, hours, needed } from '@/lib/smallshare';
import ref from './fixtures/smallshare-ref.json';

describe('small share', () => {
  it('needs as many people as the reference in Python', () => {
    expect(ref).toHaveLength(12);
    for (const o of ref) {
      expect(needed(o.p2, o.share)).toBe(o.n);
      expect(hours(o.p2, o.share)).toBeCloseTo(o.hours, 8);
      expect(harmed(o.p2, o.share)).toBeCloseTo(o.harmed, 6);
    }
  });
  it('shows that a small share helps most against big faults', () => {
    render(<SmallShare />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('30 times as many extra wrong answers');
    fireEvent.click(screen.getByLabelText(/Slightly worse/));
    expect(verdict()).toContain('2 times as many extra wrong answers, but you know it 25 times sooner');
    expect(screen.getByText('7.5 days')).toBeTruthy();
  });
});
