import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FirstWrongStep } from '@/components/lesson/FirstWrongStep';
import { CASES, judge } from '@/lib/firstwrong';
import ref from './fixtures/firstwrong-ref.json';

describe('first wrong step', () => {
  it('agrees with a simulation that stops at the first violated fact', () => {
    expect(Object.fromEntries(CASES.map((c) => [c.id, c.first]))).toEqual(ref);
    for (const c of CASES) expect(judge(c, c.steps.length - 1)).toBe('late');
  });
  it('leads up from the damage to the beginning, and starts afresh with each case', () => {
    render(<FirstWrongStep />);
    const say = () => screen.getByTestId('verdict').textContent;
    fireEvent.click(screen.getByText(/Done! 40 plants/));
    expect(say()).toContain('Look further up');
    fireEvent.click(screen.getByText(/deliver_before=/));
    expect(say()).toContain('here it began');
    expect(say()).toContain('refuse unknown fields');
    fireEvent.click(screen.getByRole('button', { name: 'Case 2' }));
    expect(say()).toBe('Not chosen yet.');
    fireEvent.click(screen.getByText(/Error 503/));
    expect(say()).toContain('Look further down');
  });
});
