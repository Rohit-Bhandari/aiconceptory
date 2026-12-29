import fs from 'node:fs';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MockRoom } from '@/components/lesson/MockRoom';
import { MOCKS, WEIGHT, phase, score, type Marks } from '@/lib/mockroom';
import ref from './fixtures/mockroom-ref.json';

beforeEach(() => { localStorage.clear(); vi.useFakeTimers(); });
afterEach(() => { cleanup(); vi.useRealTimers(); });
const pass = (minutes: number) => act(() => { vi.advanceTimersByTime(minutes * 60000); });
const start = (label: RegExp, i = 0) => { render(<MockRoom />); fireEvent.click(screen.getByText(`${i + 1}. ${MOCKS[i].name}`)); fireEvent.click(screen.getByText(label)); };
describe('MockRoom', () => {
  it('has ten complete tasks, and every review link leads to a lesson', () => {
    expect(MOCKS.length).toBe(10);
    expect(Object.values(WEIGHT).reduce((a, b) => a + b)).toBe(100);
    for (const m of MOCKS) {
      expect(m.checks.length).toBe(12); expect(m.interruptions.length).toBe(3);
      for (const [, href] of m.review) expect(fs.existsSync(`content${href}.mdx`), href).toBe(true);
    }
  });
  it('scores like the independent calculation', () => {
    for (const c of ref.cases) {
      const s = score(MOCKS[0], Object.fromEntries(c.marks.map((v, i) => [i, v])) as Marks);
      expect(Math.abs(s.total - c.total)).toBeLessThanOrEqual(0.5); expect(Math.abs(s.lost - c.lost)).toBeLessThanOrEqual(0.5); expect(s.gap).toBe(c.gap);
    }
  });
  it('keeps time, interrupts, and stops after 40 minutes', () => {
    start(/Start: 40/);
    expect(screen.getByTestId('mr-phase').textContent).toContain('Goal');
    expect(screen.queryAllByTestId('mr-ask').length).toBe(0);
    pass(12.1); expect(screen.getAllByTestId('mr-ask').length).toBe(1); expect(screen.getByTestId('mr-phase').textContent).toContain('Data');
    fireEvent.click(screen.getByText('Pause')); pass(15); expect(screen.getAllByTestId('mr-ask').length).toBe(1);
    fireEvent.click(screen.getByText('Go on')); pass(10); expect(screen.getAllByTestId('mr-ask').length).toBe(2);
    pass(20); expect(screen.getByText(/What was hard about it/)).toBeTruthy();
  });
  it('runs four times as fast in the short version', () => {
    start(/Short version/, 5);
    pass(3.1); expect(screen.getAllByTestId('mr-ask').length).toBe(1); expect(screen.getByTestId('mr-clock').textContent).toMatch(/^3:0/);
    fireEvent.click(screen.getByText('Skip to the next question')); expect(screen.getAllByTestId('mr-ask').length).toBe(2);
    pass(6); expect(screen.getByText(/What was hard about it/)).toBeTruthy();
  });
  it('names the gap and remembers the result', () => {
    start(/Start: 40/);
    fireEvent.click(screen.getByText('I’m finished'));
    const own = screen.getAllByText('On my own'), not = screen.getAllByText('Not said');
    own.forEach((b, i) => fireEvent.click(i === 6 || i === 7 ? not[i] : b));
    expect(screen.getByTestId('mr-result').textContent).toContain('80 of 100');
    expect(screen.getByTestId('mr-result').textContent).toContain('Measuring: 20');
    fireEvent.click(screen.getByText('All ten tasks'));
    expect(screen.getByText('80 of 100')).toBeTruthy();
  });
  it('knows the phase at each minute', () => { expect([0, 8, 17, 24, 32, 36].map(phase)).toEqual(['Goal, task, a few numbers', 'Data', 'Model', 'Measuring', 'Operation, keeping it good', 'Their questions']); });
});
