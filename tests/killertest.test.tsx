import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { KillerTest } from '@/components/lesson/KillerTest';
import { PROGRAMS, attend, encode, grads, kmeans, logistic, netLoss, nudge, trainNet } from '@/lib/killertest';
import ref from './fixtures/killertest-ref.json';

afterEach(cleanup);
const near = (a: number[], b: (number | null)[], d = 8) => a.forEach((v, i) => (b[i] === null ? expect(v).toBeNaN() : expect(v).toBeCloseTo(b[i]!, d)));
describe('KillerTest', () => {
  it('calculates the same as numpy', () => {
    const A = [[1, 0], [0, 1], [1, 1]];
    attend(A).forEach((r, i) => { near(r.w, ref.att[0][i]); near(r.out, ref.att[1][i]); });
    attend([A[0], A[1], [5, -5]]).forEach((r, i) => near(r.out, ref.att[2][i]));
    [[1, 13], [1, 13, 500], [1, 3]].forEach((s, i) => { const k = kmeans([1, 2, 3, 11, 12, 13], s); near(k.c, ref.km[i][0]); near(k.loss, ref.km[i][1]); });
    near([logistic([-1, 1], [0, 1], 0), logistic([-2, -1, 1, 2], [0, 0, 1, 1], 100)], ref.lr);
    const n = { w1: [0.5, -0.4], w2: [0.3, 0.8] };
    expect(netLoss(n)).toBeCloseTo(ref.bp.start, 8); near(grads(n).w1, ref.bp.wrong); near([nudge(n, 0), nudge(n, 1)], ref.bp.true, 5); expect(trainNet(50)).toBeCloseTo(ref.bp.after, 8);
    expect(encode('abc')).toEqual(['ab', 'c']); expect(encode('abcab').join('')).toBe('abcab');
  });
  it('has exactly one check per program that notices the bug', () => { for (const p of PROGRAMS) expect(p.checks.filter((c) => !c.run().ok), p.name).toHaveLength(1); });
  it('can be solved with five checks', () => {
    render(<KillerTest />);
    for (const p of PROGRAMS) {
      fireEvent.click(screen.getByRole('tab', { name: new RegExp(p.name) }));
      expect(screen.queryByTestId('kt-bug')).toBeNull();
      fireEvent.click(screen.getByText(p.checks.find((c) => !c.run().ok)!.ask));
      expect(screen.getByTestId('kt-bug').textContent).toContain(p.bug);
    }
    expect(screen.getByTestId('kt-score').textContent).toContain('5 of 5, with 5 checks. Perfect');
  });
});
