import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { NarrowDoor } from '@/components/lesson/NarrowDoor';
import { week } from '@/lib/narrowdoor';
import ref from './fixtures/narrowdoor-ref.json';

afterEach(cleanup);
describe('NarrowDoor', () => {
  it('matches the independent reference for every setting', () => {
    for (const [k, want] of Object.entries(ref)) {
      const [x, a, d] = k.split('-').map(Number);
      const mine = week(x, a === 1, d === 1);
      for (const f of ['written', 'good', 'need', 'has', 'slip', 'gain'] as const) expect(mine[f]).toBeCloseTo(want[f], 7);
    }
  });
  it('turns a loss into a gain with both rules', () => {
    render(<NarrowDoor />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('less work done');
    const [first, doors] = screen.getAllByRole('checkbox');
    fireEvent.click(first);
    expect(verdict()).toContain('Past the best point');
    fireEvent.click(doors);
    fireEvent.change(screen.getByRole('slider'), { target: { value: '13' } });
    expect(verdict()).toContain('best point for this team');
    fireEvent.change(screen.getByRole('slider'), { target: { value: '8' } });
    expect(verdict()).toContain('still room');
  });
});
