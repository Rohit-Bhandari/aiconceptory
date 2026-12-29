import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { NightPorter } from '@/components/lesson/NightPorter';
import { LIMIT, night, season, type Outcome } from '@/lib/nightporter';
import ref from './fixtures/nightporter-ref.json';

afterEach(cleanup);
const skills = (k: string) => ({ memory: k[0] === '1', check: k[1] === '1', ask: k[2] === '1' });
describe('NightPorter', () => {
  it('comes close to the exact chances in every combination', () => {
    for (const [k, want] of Object.entries(ref)) {
      const got = season(skills(k), 20000), shown = season(skills(k));
      for (const [o, p] of Object.entries(want)) { expect(Math.abs(got[o as Outcome] - p), `${k} ${o}`).toBeLessThan(0.012); expect(Math.abs(shown[o as Outcome] - p), `${k} ${o} shown`).toBeLessThan(0.03); }
    }
  });
  it('never takes longer than allowed, and always ends with a report', () => {
    for (let i = 1; i < 300; i++) for (const k of Object.keys(ref)) { const { log } = night(i, skills(k)); expect(log.at(-1)![0]).toBeLessThanOrEqual(LIMIT); expect(log.at(-1)![1]).toContain('Reports'); }
  });
  it('shows that the abilities help above all together', () => {
    render(<NightPorter />);
    const right = () => parseInt(screen.getByTestId('ns-right').textContent!);
    const none = right(); expect(none).toBeGreaterThan(41); expect(none).toBeLessThan(48);
    screen.getAllByRole('checkbox').forEach((c) => fireEvent.click(c));
    expect(right()).toBeGreaterThan(82);
    const before = screen.getByText(/^Evening/).textContent; fireEvent.click(screen.getByText('Next evening')); expect(screen.getByText(/^Evening/).textContent).not.toBe(before);
  });
});
