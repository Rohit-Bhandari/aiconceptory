import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SmokeAlarm } from '@/components/lesson/SmokeAlarm';
import { NEVER, run, type Signal } from '@/lib/smokealarm';
import ref from './fixtures/smokealarm-ref.json';

describe('smoke alarm', () => {
  it('agrees with the reference in Python', () => {
    expect(ref).toHaveLength(128);
    for (const [signals, rule, spread, noticed, stopped, lost, checks, falseAlarms] of ref as [Signal[], boolean, boolean, number | null, number | null, number | null, number, number][]) {
      const r = run(signals, rule, spread);
      expect(r.noticed).toBe(noticed ?? NEVER);
      expect(r.stopped).toBe(stopped ?? NEVER);
      expect(r.lost).toBe(lost ?? NEVER);
      expect(r.checks).toBe(checks);
      expect(r.falseAlarms).toBeCloseTo(falseAlarms, 9);
    }
  });
  it('shows what notices the new trick', () => {
    render(<SmokeAlarm />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('Noticed late');
    fireEvent.click(screen.getByLabelText(/for each concert/));
    expect(verdict()).toContain('Noticed quickly, stopped slowly');
    expect(verdict()).toContain('about 4 a month');
    fireEvent.click(screen.getByLabelText(/quick rule/));
    expect(verdict()).toContain('Caught early');
    fireEvent.click(screen.getByLabelText(/other side learns/));
    expect(verdict()).toContain('Noticed late');
    fireEvent.click(screen.getByLabelText(/strangest/));
    expect(verdict()).toContain('Caught early');
    for (const l of [/Complaints/, /for each concert/, /strangest/]) fireEvent.click(screen.getByLabelText(l));
    expect(verdict()).toContain('Nobody notices');
  });
});
