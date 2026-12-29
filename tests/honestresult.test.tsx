import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { HonestResult } from '@/components/lesson/HonestResult';
import { honest } from '@/lib/honestresult';
import ref from './fixtures/honestresult-ref.json';

afterEach(cleanup);
const say = () => screen.getByTestId('hr-say').textContent!;
describe('HonestResult', () => {
  it('agrees with the independent calculation', () => {
    for (const c of ref.cases) {
      const h = honest(c.south, c.n);
      expect(h.own).toBeCloseTo(c.own, 4); expect(h.without).toBeCloseTo(c.without, 4); expect(h.low).toBeCloseTo(c.low, 4); expect(h.high).toBeCloseTo(c.high, 4); expect(h.clear).toBe(c.clear);
    }
    expect([honest(9, ref.need - 10).clear, honest(9, ref.need).clear]).toEqual([false, true]);
  });
  it('gets smaller and more honest with each step', () => {
    render(<HonestResult />);
    expect(say()).toContain('43% faster');
    fireEvent.click(screen.getByText('Add the south'));
    expect(say()).toContain('my part at about 2.5 days');
    fireEvent.click(screen.getByText('Add the give or take'));
    expect(say()).toContain('It could still be chance');
    fireEvent.change(screen.getByLabelText('Potholes counted'), { target: { value: '200' } });
    expect(say()).toContain('about 2.5 days, give or take 1.9');
    expect(screen.getByTestId('hr-next').textContent).toContain('fair comparison');
  });
  it('has a sentence for every position of the south', () => {
    render(<HonestResult />);
    fireEvent.click(screen.getByText('Add the south'));
    const move = (v: string) => fireEvent.change(screen.getByLabelText('South, later'), { target: { value: v } });
    move('6.5'); expect(say()).toContain('can’t show');
    move('11.8'); expect(say()).toContain('nothing changed');
    move('12.8'); expect(say()).toContain('1.0 days slower');
  });
});
