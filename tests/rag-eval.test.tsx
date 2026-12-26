import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { BetterOrLuck } from '@/components/lesson/BetterOrLuck';
import { FaultFinder } from '@/components/lesson/FaultFinder';
import { CASES, firstPart, luck } from '@/lib/rag-eval';
import reference from './fixtures/better-or-luck-ref.json';

afterEach(cleanup);

describe('luck', () => {
  it('matches the exact binomial test of scipy for every pair up to 30', () => {
    for (const [better, worse, p] of reference as number[][]) expect(luck(better, worse)).toBeCloseTo(p, 10);
    expect(luck(0, 0)).toBe(1);
  });
});

describe('FaultFinder', () => {
  it('has one clear part for each case, and uses all four parts', () => {
    expect(CASES.map(firstPart)).toEqual(['search', 'writing', 'documents', 'key', 'search', 'writing']);
    expect(firstPart({ complete: true, faithful: true, correct: true })).toBeNull();
  });

  it('counts the right choices and explains the wrong ones', () => {
    render(<FaultFinder />);
    const groups = screen.getAllByRole('group');
    groups.forEach((g) => fireEvent.click(within(g).getByText('Search')));
    expect(screen.getByTestId('fault-finder').textContent).toBe('You found the right part in 2 of 6 cases.');
    expect(screen.getByText('Better: Documents.')).toBeTruthy();
    fireEvent.click(within(groups[2]).getByText('Documents'));
    expect(screen.getByTestId('fault-finder').textContent).toBe('You found the right part in 3 of 6 cases.');
  });
});

describe('BetterOrLuck', () => {
  it('starts with the example of the lesson and changes its verdict', () => {
    render(<BetterOrLuck />);
    const status = screen.getByTestId('better-or-luck');
    expect(status.textContent).toContain('about 39 of 100');
    expect(status.textContent).toContain('easily be luck');
    fireEvent.click(screen.getByText('8 against 1'));
    expect(status.textContent).toContain('about 4 of 100');
    expect(status.textContent).toContain('probably better');
    fireEvent.change(screen.getByLabelText(/Now right/), { target: { value: '0' } });
    fireEvent.change(screen.getByLabelText(/Now wrong/), { target: { value: '12' } });
    expect(status.textContent).toContain('fewer than 1 of 100');
    expect(status.textContent).toContain('probably worse');
  });
});
