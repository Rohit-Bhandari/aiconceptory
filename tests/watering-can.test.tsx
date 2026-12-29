import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { WateringCan } from '@/components/lesson/WateringCan';
import { run } from '@/lib/wateringcan';
import ref from './fixtures/wateringcan-ref.json';

afterEach(cleanup);
describe('WateringCan', () => {
  it('matches the independent reference for every setting', () => {
    for (const [k, want] of Object.entries(ref)) {
      const [budget, personal] = k.split('-');
      const mine = run(Number(budget), personal === '1');
      expect(mine.plan).toEqual(want.plan);
      for (const f of ['first', 'last', 'total', 'reach'] as const) expect(mine[f]).toBeCloseTo(want[f], 8);
    }
  });
  it('looks best in week 1 where it ends worst', () => {
    render(<WateringCan />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('wonderful first week');
    expect(screen.getByText('6%')).toBeTruthy();
    fireEvent.change(screen.getByRole('slider'), { target: { value: '6' } });
    expect(verdict()).toContain('everybody gets the same');
    fireEvent.click(screen.getByRole('checkbox'));
    expect(screen.getByText('fans: 7, most people: 5, easily annoyed: 2')).toBeTruthy();
    expect(verdict()).toContain('not worth it');
  });
});
