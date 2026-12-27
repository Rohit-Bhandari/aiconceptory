import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ReadTwenty } from '@/components/lesson/ReadTwenty';
import { KINDS, WAYS, expected, type Kind, type Plan, type Way } from '@/lib/readtwenty';
import ref from './fixtures/readtwenty-ref.json';

describe('read twenty', () => {
  it('agrees with counting run by run, for every plan', () => {
    const ways = Object.keys(WAYS) as Way[];
    expect(ref.length).toBeGreaterThan(100);
    for (const [plan, want] of ref as [number[], Record<Kind, number>][]) {
      const got = expected(Object.fromEntries(ways.map((w, i) => [w, plan[i]])) as Plan);
      for (const k of Object.keys(KINDS) as Kind[]) expect(got[k], `${plan} ${k}`).toBeCloseTo(want[k], 9);
    }
  });
  it('shows about one bad run at random, all twenty with the check, and every kind with a mix', () => {
    render(<ReadTwenty />);
    const text = (id: string) => screen.getByTestId(id).textContent;
    const click = (name: string, times: number) => { for (let i = 0; i < times; i++) fireEvent.click(screen.getByLabelText(name)); };
    expect(text('total')).toBe('1.2');
    expect((screen.getByLabelText('More: At random') as HTMLButtonElement).disabled).toBe(true);
    click('Fewer: At random', 4);
    expect(text('verdict')).toContain('not reading anything');
    click('More: Says “booked”, but no booking exists', 4);
    expect(text('total')).toBe('20.0');
    expect(text('verdict')).toContain('misunderstood the person');
    click('Fewer: Says “booked”, but no booking exists', 3);
    click('More: At random', 1);
    click('More: More than 20 steps', 1);
    click('More: The person asks the same again', 1);
    expect(text('free')).toBe('0');
    expect(text('verdict')).toContain('every kind at least once');
  });
});
