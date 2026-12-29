import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { TurnTimer } from '@/components/lesson/TurnTimer';
import { summary } from '@/lib/turntimer';
import ref from './fixtures/turntimer-ref.json';

afterEach(cleanup);
describe('TurnTimer', () => {
  it('matches the independent simulation for every setting', () => {
    for (const [k, want] of Object.entries(ref)) {
      const [w, f] = k.split('-');
      const { r } = summary({ wait: Number(w), meaning: f[0] === '1', early: f[1] === '1' });
      expect(r.map((x) => ({ gap: x.gap, cut: x.cut }))).toEqual(want);
    }
  });
  it('trades cutting off against silence, and does better with both aids', () => {
    render(<TurnTimer />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('2 of 4 callers are cut off');
    fireEvent.change(screen.getByRole('slider'), { target: { value: '900' } });
    expect(verdict()).toContain('Nobody is cut off. The silence lasts 1.6');
    fireEvent.change(screen.getByRole('slider'), { target: { value: '500' } });
    screen.getAllByRole('checkbox').forEach((c) => fireEvent.click(c));
    expect(verdict()).toContain('after 0.7 seconds');
    expect(verdict()).toContain('complete sentence');
  });
});
