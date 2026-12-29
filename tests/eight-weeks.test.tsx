import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { EightWeeks } from '@/components/lesson/EightWeeks';
import { plan, type Work } from '@/lib/eightweeks';
import ref from './fixtures/eightweeks-ref.json';

describe('eight weeks', () => {
  it('agrees with the reference in Python', () => {
    expect(ref).toHaveLength(256);
    for (const r of ref) expect(plan(r.done as Work[])).toMatchObject({ test: r.test, august: r.august, weeks: r.weeks });
  });
  it('rewards the simple things first', () => {
    render(<EightWeeks />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('nobody notices');
    fireEvent.click(screen.getByText('Clear the list'));
    for (const l of [/same weekday/, /weather/, /holidays/, /counters/, /events/, /boosted/, /Alarm/]) fireEvent.click(screen.getByLabelText(l));
    expect(verdict()).toContain('Nobody can do better');
    fireEvent.click(screen.getByLabelText(/deep network/));
    expect(verdict()).toContain('too many');
  });
});
