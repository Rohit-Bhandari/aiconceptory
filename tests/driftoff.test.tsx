import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { DriftOff } from '@/components/lesson/DriftOff';
import { result, type Hand } from '@/lib/driftoff';
import ref from './fixtures/driftoff-ref.json';

afterEach(cleanup);
describe('DriftOff', () => {
  it('matches the independent simulation for every setting', () => {
    for (const [k, want] of Object.entries(ref)) {
      const [hand, n, rounds] = k.split('-');
      const r = result(Number(n), hand as Hand, Number(rounds));
      expect([r.points, r.stay, r.paths.map((p) => p.length - 1)]).toEqual([want.points, want.stay, want.steps]);
      expect(r.reach).toBeCloseTo(want.reach, 8);
    }
  });
  it('shows that corrections beat repetition', () => {
    render(<DriftOff />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('None of the 20');
    fireEvent.change(screen.getByRole('slider'), { target: { value: '4' } });
    expect(verdict()).toContain('11 of 20');
    fireEvent.change(screen.getByRole('slider'), { target: { value: '0' } });
    fireEvent.click(screen.getByText('Let it try, and correct it'));
    expect(verdict()).toContain('20 of 20');
    expect(verdict()).toContain('225 moments');
  });
});
