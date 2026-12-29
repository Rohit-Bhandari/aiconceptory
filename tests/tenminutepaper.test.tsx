import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { TenMinutePaper } from '@/components/lesson/TenMinutePaper';
import { BUDGET, PARTS, QUESTIONS, covered, minutes } from '@/lib/tenminutepaper';
import ref from './fixtures/tenminutepaper-ref.json';

afterEach(cleanup);
const read = (id: string) => fireEvent.click(screen.getByRole('button', { name: new RegExp(PARTS.find((p) => p.id === id)!.name) }));
describe('TenMinutePaper', () => {
  it('allows as many ways of reading as counted independently', () => {
    const all = Array.from({ length: 1 << PARTS.length }, (_, m) => PARTS.filter((_, i) => m & (1 << i)).map((p) => p.id)).filter((s) => minutes(s) <= BUDGET), full = all.filter((s) => covered(s) === 5);
    expect([minutes(PARTS.map((p) => p.id)), all.length, full.length, Math.min(...full.map(minutes))]).toEqual([ref.total, ref.possible, ref.full, ref.cheapest]);
    expect(PARTS.find((p) => p.id === 'abstract')!.text).toContain(`${ref.trees}%`);
  });
  it('leaves somebody who reads from the front with one answer', () => {
    render(<TenMinutePaper />);
    ref.front.forEach(read);
    expect(screen.getByTestId('tmp-left').textContent).toContain('0 of 10');
    fireEvent.click(screen.getByText(/Ask me/));
    expect(screen.getByTestId('tmp-covered').textContent).toBe(`${ref.frontCovers} of the 5`);
  });
  it('counts the right answers', () => {
    render(<TenMinutePaper />);
    ['abstract', 'figure', 'table', 'ablation', 'limits', 'appendix'].forEach(read);
    fireEvent.click(screen.getByText(/Ask me/));
    expect(screen.getByTestId('tmp-covered').textContent).toBe('5 of the 5');
    QUESTIONS.forEach((q) => fireEvent.click(screen.getByText(q.options[q.right])));
    expect(screen.getByTestId('tmp-score').textContent).toContain('5 of 5.');
  });
});
