import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { ContextBudget } from '@/components/lesson/ContextBudget';
import { SameModel } from '@/components/lesson/SameModel';
import { fill, type Strategy } from '@/lib/contextbudget';
import { solved } from '@/lib/samemodel';
import reference from './fixtures/budget-ref.json';

afterEach(cleanup);

describe('the same model in four harnesses', () => {
  it('shows the recorded results', () => {
    expect(([0, 1, 2, 3] as const).map(solved)).toEqual([1, 3, 4, 6]);
    render(<SameModel />);
    const status = screen.getByTestId('same-model');
    expect(status.textContent).toContain('1 of 6');
    fireEvent.click(screen.getByText('+ exact test message'));
    expect(status.textContent).toContain('6 of 6');
    expect(screen.queryByText('still broken')).toBeNull();
  });
});

describe('the context budget', () => {
  it('matches the Python reference', () => {
    for (const [tools, result, strategy, fullAt, read, compactions, last] of reference as [number, number, Strategy, number, number, number, number][]) {
      const r = fill(tools, result, 60, strategy);
      expect([r.fullAt, r.read, r.compactions, r.used.at(-1)]).toEqual([fullAt, read, compactions, last]);
    }
  });

  it('tells the reader', () => {
    render(<ContextBudget />);
    const status = screen.getByTestId('context-budget');
    expect(status.textContent).toContain('The task fails');
    fireEvent.click(screen.getByText('Load when needed: 5,000'));
    expect(status.textContent).toContain('The task fails');
    fireEvent.click(screen.getByText('Clear results after 10 steps'));
    expect(status.textContent).toContain('All 60 steps are done');
  });
});
