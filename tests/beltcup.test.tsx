import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { BeltCup } from '@/components/lesson/BeltCup';
import { follow } from '@/lib/beltcup';
import ref from './fixtures/beltcup-ref.json';

afterEach(cleanup);
describe('BeltCup', () => {
  it('matches the independent simulation for every setting', () => {
    for (const [k, [worst, swing]] of Object.entries(ref)) {
      const [g, d, f] = k.split('-');
      const r = follow({ gain: Number(g), delay: Number(d), joints: f[0] === '1', belt: f[1] === '1' });
      expect(r.worst).toBeCloseTo(worst, 6);
      expect(r.swing).toBeCloseTo(swing, 6);
    }
  });
  it('needs both aids when the model is slow', () => {
    for (const joints of [false, true]) for (const belt of [false, true]) {
      const some = Array.from({ length: 20 }, (_, i) => follow({ gain: i + 1, delay: 200, joints, belt }).worst <= 1).some(Boolean);
      expect(some).toBe(joints && belt);
    }
  });
  it('tells what goes wrong', () => {
    render(<BeltCup />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    fireEvent.change(screen.getByRole('slider'), { target: { value: '10' } });
    expect(verdict()).toContain('swings to and fro');
    fireEvent.click(screen.getAllByRole('checkbox')[0]);
    expect(verdict()).toContain('3.6 cm behind');
    fireEvent.click(screen.getAllByRole('checkbox')[1]);
    expect(verdict()).toContain('gets the cup');
  });
});
