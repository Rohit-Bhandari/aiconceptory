import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { SpendGate } from '@/components/lesson/SpendGate';
import { RefundDesk } from '@/components/lesson/RefundDesk';
import { MondayCalls } from '@/components/lesson/MondayCalls';
import { gate } from '@/lib/spendgate';
import { best, week } from '@/lib/refunddesk';
import { morning } from '@/lib/mondaycalls';
import desk from './fixtures/refunddesk-ref.json';
import calls from './fixtures/mondaycalls-ref.json';

afterEach(cleanup);
describe('SpendGate', () => {
  it('has the numbers that the lesson quotes', () => {
    expect(gate(new Set()).lost).toBe(6450);
    expect(gate(new Set(['size']))).toMatchObject({ lost: 1470, questions: 4 });
    expect(gate(new Set(['size', 'payee'])).lost).toBe(980);
    expect(gate(new Set(['payee', 'once', 'details', 'order']))).toMatchObject({ lost: 0, questions: 4 });
    expect(gate(new Set(['size', 'payee', 'once', 'details', 'order']))).toMatchObject({ lost: 0, questions: 6 });
  });
  it('explains what got through', () => {
    render(<SpendGate />);
    const verdict = () => screen.getByTestId('gate-verdict').textContent;
    expect(verdict()).toContain('1,470 euros');
    const box = screen.getAllByRole('checkbox');
    box.slice(1).forEach((b) => fireEvent.click(b));
    expect(verdict()).toContain('more questions');
    fireEvent.click(box[0]);
    expect(verdict()).toContain('only asked four times');
    [1, 2, 3, 4].forEach((i) => fireEvent.click(box[i]));
    expect(verdict()).toContain('nobody looked');
  });
});
describe('RefundDesk', () => {
  it('matches the independent reference for every setting', () => {
    for (const [k, want] of Object.entries(desk)) {
      const [a, p, u, l] = k.split('-').map(Number), mine = week(a, p, u, l === 1);
      for (const f of ['lost', 'staff', 'gone', 'total'] as const) expect(mine[f], `${k} ${f}`).toBeCloseTo(want[f], 6);
    }
    expect(best(0, false)).toMatchObject({ instant: 0, person: 200 });
    expect(best(40, false).instant).toBe(45);
    expect(best(40, true).instant).toBe(10);
  });
  it('shows who pays, and what happens when the limit gets around', () => {
    render(<RefundDesk />);
    const verdict = () => screen.getByTestId('desk-verdict').textContent;
    expect(verdict()).toContain('honest customers pay');
    expect(screen.getByTestId('desk-total').textContent).toContain('5,651');
    const [now, , upset] = screen.getAllByRole('slider');
    fireEvent.change(now, { target: { value: '3' } });
    expect(verdict()).toContain('about as cheap');
    fireEvent.click(screen.getByRole('checkbox'));
    expect(verdict()).toContain('got around');
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.change(now, { target: { value: '0' } }); fireEvent.change(upset, { target: { value: '0' } });
    expect(verdict()).toContain('about as cheap');
  });
});
describe('MondayCalls', () => {
  it('matches the independent reference', () => {
    for (const [k, want] of Object.entries(calls)) {
      const [w, d, c] = k.split('-').map(Number), mine = morning(w, d, c);
      for (const f of ['calls', 'left', 'waited', 'peak', 'paid'] as const) expect(mine[f], `${k} ${f}`).toBeCloseTo(want[f], 6);
    }
  });
  it('is only calm with places that are ready, and not with the contract', () => {
    render(<MondayCalls />);
    const verdict = () => screen.getByTestId('mon-verdict').textContent;
    expect(verdict()).toContain('149 people hang up');
    const [warm, delay] = screen.getAllByRole('slider');
    fireEvent.change(delay, { target: { value: '1' } });
    expect(verdict()).toContain('37 people');
    fireEvent.change(warm, { target: { value: '140' } });
    expect(verdict()).toContain('Nobody has to wait.');
    fireEvent.click(screen.getByRole('checkbox'));
    expect(verdict()).toContain('contract');
  });
});
