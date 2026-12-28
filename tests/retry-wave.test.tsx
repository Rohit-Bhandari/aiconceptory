import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { RetryWave } from '@/components/lesson/RetryWave';
import { wave, type Policy } from '@/lib/retrywave';
import ref from './fixtures/retrywave-ref.json';

describe('retry wave', () => {
  it('agrees with the reference in Python', () => {
    for (const r of ref) {
      const w = wave(r.policy as Policy, r.tries, r.second);
      expect(w.lost).toBeCloseTo(r.lost, 6);
      expect(w.calls).toBeCloseTo(r.calls, 6);
      expect(w.last).toBe(r.last);
      w.load.forEach((x, i) => expect(x).toBeCloseTo(r.load[i], 6));
    }
  });
  it('only helps when the waiting times differ', () => {
    render(<RetryWave />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('400 of 1,000 people get nothing.');
    fireEvent.click(screen.getByLabelText(/After 2, then 4/));
    expect(verdict()).toContain('400 of 1,000 people get nothing.');
    fireEvent.click(screen.getByLabelText(/random time/));
    expect(verdict()).toContain('Everybody gets an answer.');
  });
});
