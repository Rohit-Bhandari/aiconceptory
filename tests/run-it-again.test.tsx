import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { RunItAgain } from '@/components/lesson/RunItAgain';
import { run, type Mode } from '@/lib/runitagain';
import ref from './fixtures/runitagain-ref.json';

describe('run it again', () => {
  it('agrees with a real database for all 12 settings', () => {
    expect(ref).toHaveLength(12);
    for (const r of ref) expect(Object.values(run({ mode: r.mode as Mode, back: r.back, unique: r.unique }))).toEqual(r.sum);
  });
  it('is wrong without an error, until the job can be repeated', () => {
    render(<RunItAgain />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('2 of 3 days are wrong. No error message anywhere.');
    fireEvent.click(screen.getByLabelText('Replace the whole day'));
    fireEvent.click(screen.getByLabelText('Keep each order number only once'));
    expect(verdict()).toContain('1 of 3 days is wrong');
    fireEvent.click(screen.getByLabelText('Look at the day before again'));
    expect(verdict()).toContain('All three days are right');
  });
});
