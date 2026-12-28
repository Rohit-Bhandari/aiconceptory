import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MorningRush } from '@/components/lesson/MorningRush';
import { day, type Rule, type Startup } from '@/lib/morningrush';
import ref from './fixtures/morningrush-ref.json';

describe('morning rush', () => {
  it('agrees with the reference in Python', () => {
    expect(ref).toHaveLength(18);
    for (const r of ref) {
      const d = day(r.rule as Rule, r.startup as Startup, r.least as 0 | 1);
      expect(d.hours).toBeCloseTo(r.hours, 6);
      expect([d.slow, d.slowAtNight, d.longest, d.asked]).toEqual([r.slow, r.slowAtNight, r.longest, r.asked]);
      expect(r.answered).toBe(r.asked);
    }
  });
  it('shows who has to wait when the help comes late', () => {
    render(<MorningRush />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('300 euros a day. Nobody waits');
    fireEvent.click(screen.getByLabelText(/React/));
    expect(verdict()).toContain('at night, up to 8 minutes');
    fireEvent.click(screen.getByLabelText(/Look ahead/));
    fireEvent.click(screen.getByLabelText(/always left on/));
    expect(verdict()).toContain('Nobody waits');
  });
});
