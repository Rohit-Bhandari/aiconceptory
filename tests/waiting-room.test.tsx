import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { WaitingRoom } from '@/components/lesson/WaitingRoom';
import { shift } from '@/lib/waitingroom';
import ref from './fixtures/waitingroom-ref.json';

afterEach(cleanup);
describe('WaitingRoom', () => {
  it('matches the independent reference for every setting', () => {
    for (const [k, want] of Object.entries(ref)) {
      const [t, c, s] = k.split('-').map(Number);
      const mine = shift(t, c, s === 1);
      for (const f of ['solved', 'handed', 'busy', 'wait', 'total'] as const) {
        if (want[f] === null) expect(mine[f]).toBeNull();
        else expect(mine[f]).toBeCloseTo(want[f] as number, 7);
      }
    }
  });
  it('solves the most where the queue grows for ever', () => {
    render(<WaitingRoom />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('worst hour');
    expect(screen.getByText('grows for ever')).toBeTruthy();
    const [tries, crew] = screen.getAllByRole('slider');
    fireEvent.change(tries, { target: { value: '3' } });
    expect(verdict()).toContain('shortest way');
    fireEvent.change(crew, { target: { value: '12' } });
    expect(verdict()).toContain('something better');
    fireEvent.change(tries, { target: { value: '1' } });
    expect(verdict()).toContain('hand over early');
    fireEvent.change(crew, { target: { value: '5' } });
    expect(verdict()).toContain('No setting helps');
    fireEvent.click(screen.getByRole('checkbox'));
    expect(verdict()).toContain('too early');
  });
});
