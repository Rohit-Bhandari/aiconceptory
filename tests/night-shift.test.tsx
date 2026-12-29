import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { NightShift } from '@/components/lesson/NightShift';
import { fortnight, type Night } from '@/lib/nightshift';
import ref from './fixtures/nightshift-ref.json';

afterEach(cleanup);
describe('NightShift', () => {
  it('matches the independent reference on every night', () => {
    for (const [k, nights] of Object.entries(ref as Record<string, Night[]>)) {
      const mine = fortnight(k[0] === '1', k[1] === '1', k[2] === '1');
      nights.forEach((n, i) => (Object.keys(n) as (keyof Night)[]).forEach((f) => expect(mine[i][f]).toBeCloseTo(n[f], 3)));
    }
  });
  it('shrinks with a perfect forecast, and keeps its size with an "error"', () => {
    render(<NightShift />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('shrinking');
    fireEvent.click(screen.getByLabelText(/safe time/));
    expect(verdict()).toContain('disappearing');
    expect(screen.getByText('0%')).toBeTruthy();
    fireEvent.click(screen.getByLabelText(/three couriers are ill/));
    expect(screen.getByRole('img').getAttribute('aria-label')).toContain('15, 10, 8, 4');
    fireEvent.click(screen.getByLabelText(/Everybody who looked/));
    expect(verdict()).toContain('keeps its size');
    expect(screen.getByText('44%')).toBeTruthy();
  });
});
