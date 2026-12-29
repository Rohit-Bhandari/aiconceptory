import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { StoryCutter } from '@/components/lesson/StoryCutter';
import { LINES, review, type Edit } from '@/lib/storycutter';
import ref from './fixtures/storycutter-ref.json';

afterEach(cleanup);
const best: Edit = { stack: 'cut', team: 'cut', blame: 'cut', happy: 'cut', cause: 'mine', stop: 'mine', guard: 'mine' };
describe('StoryCutter', () => {
  it('counts time and shares like the independent count', () => {
    const s = review({}), b = review(best);
    expect(s.total).toBeCloseTo(ref.start, 3); expect(s.noted).toBe(ref.startNotes);
    for (const k of ['context', 'action', 'result', 'learned', 'filler'] as const) expect(s[k]).toBeCloseTo(ref.startShares[k], 3);
    expect(b.total).toBeCloseTo(ref.best.total, 3); expect(b.noted).toBe(ref.best.notes); expect(b.action).toBeCloseTo(ref.best.shares.action, 3);
  });
  it('gives nothing to write down for a vague sentence', () => {
    expect(review({}).notes).toEqual([true, false, false, false, true]);
    expect(review({ cause: 'mine' }).notes[1]).toBe(true);
  });
  it('can be cut down to a good answer', () => {
    render(<StoryCutter />);
    expect(screen.getByTestId('sc-verdict').textContent).toContain('2 of 5');
    for (const id of ['cause', 'stop', 'guard']) fireEvent.click(screen.getByLabelText(`Say what I did: ${LINES.find((l) => l.id === id)!.text}`));
    expect(screen.getByTestId('sc-verdict').textContent).toContain('too long');
    for (const id of ['stack', 'team', 'blame', 'happy']) fireEvent.click(screen.getByLabelText(`Cut: ${LINES.find((l) => l.id === id)!.text}`));
    expect(screen.getByTestId('sc-time').textContent).toBe(`${Math.round(ref.best.total)} seconds`);
    expect(screen.getByTestId('sc-verdict').textContent).toContain('That’s an answer');
    fireEvent.click(screen.getByText('Back to the first version'));
    expect(screen.getByTestId('sc-time').textContent).toBe(`${Math.round(ref.start)} seconds`);
  });
});
