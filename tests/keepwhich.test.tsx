import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { KeepWhich } from '@/components/lesson/KeepWhich';
import { keep } from '@/lib/keepwhich';
import ref from './fixtures/keepwhich-ref.json';

afterEach(cleanup);
describe('KeepWhich', () => {
  it('matches the independent reference for every setting', () => {
    for (const [k, want] of Object.entries(ref)) {
      const [x, f] = k.split('-');
      const r = keep(Number(x), { error: f[0] === '1', thumb: f[1] === '1', dear: f[2] === '1' });
      expect(r.truth).toBeCloseTo(want.true, 9);
      expect(r.found).toBeCloseTo(want.found, 6);
      expect(r.silent).toBeCloseTo(want.silent, 6);
      expect(r.kept).toBeCloseTo(want.kept, 6);
      for (const [a, b] of [[r.raw, want.raw], [r.plusMinus, want.pm]] as const) {
        if (b === null) expect(a).toBeNull();
        else expect(a).toBeCloseTo(b, 9);
      }
    }
  });
  it('shows the wrong share, and the weights repairing it', () => {
    render(<KeepWhich />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('50 of 2,500');
    const [error, thumb, dear, weights] = screen.getAllByRole('checkbox');
    [error, thumb, dear].forEach((c) => fireEvent.click(c));
    expect(verdict()).toContain('signs are not used yet');
    fireEvent.change(screen.getByRole('slider'), { target: { value: '50' } });
    expect(verdict()).toContain('The dashboard says 21.2%');
    fireEvent.click(weights);
    expect(verdict()).toContain('Both at once');
    fireEvent.change(screen.getByRole('slider'), { target: { value: '0' } });
    expect(verdict()).toContain('stays invisible');
  });
});
