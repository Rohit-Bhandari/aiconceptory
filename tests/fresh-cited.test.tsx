// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { CitationJudge } from '@/components/lesson/CitationJudge';
import { IndexSync } from '@/components/lesson/IndexSync';
import { ANSWER, PASSAGES, score } from '@/lib/citation-judge';
import { friday, judge, update, type Change, type Way } from '@/lib/index-sync';
import ref from './fixtures/index-sync-ref.json';

afterEach(cleanup);
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

describe('index sync', () => {
  it('agrees with an independent Python index for every combination', () => {
    expect(ref).toHaveLength(48);
    for (const r of ref) {
      const source = friday(new Set(r.changes as Change[]));
      const { index, vectors } = update(source, r.way as Way);
      const pieces = judge(index, source);
      const missing = Object.entries(source).flatMap(([n, ps]) => ps.filter((p) => !index[n]?.includes(p))).length;
      expect({ wrong: pieces.filter((p) => p.label !== 'right').length, missing, pieces: pieces.length, vectors }, JSON.stringify(r)).toEqual({
        wrong: r.wrong,
        missing: r.missing,
        pieces: r.pieces,
        vectors: r.vectors,
      });
    }
  });
  it('shows the difference between the ways', () => {
    render(<IndexSync />);
    const text = () => screen.getByTestId('index-sync').textContent!;
    expect(text()).toContain('5 wrong pieces');
    expect(screen.getByText('Day ticket: 7.50')).toBeTruthy();
    click('Compare fingerprints');
    expect(text()).toBe('The index is right. New vectors made: 4.');
    click('Build everything again');
    expect(text()).toBe('The index is right. New vectors made: 7.');
  });
});

describe('citation judge', () => {
  it('counts recall and precision', () => {
    const s = score(ANSWER);
    expect([s.supported, s.statements, s.useful, s.citations]).toEqual([3, 5, 3, 6]);
    // The worked example from the video: 4 of 5 sentences, 3 of 6 citations.
    expect(score([]).precision).toBe(0);
    for (const st of ANSWER) for (const c of st.citations) expect(PASSAGES[c.passage - 1]).toBeTruthy();
  });
  it('explains each decision and shows the result at the end', () => {
    render(<CitationJudge />);
    const text = () => screen.getByTestId('citation-judge').textContent!;
    expect(text()).toBe('0 of 6 citations judged.');
    for (const b of screen.getAllByRole('button', { name: 'supports it' })) fireEvent.click(b);
    expect(text()).toContain('You had 3 of 6 right');
    expect(text()).toContain('Citation recall 60%');
    expect(text()).toContain('Citation precision 50%');
    expect(screen.getAllByText('Look again.')).toHaveLength(3);
  });
});
