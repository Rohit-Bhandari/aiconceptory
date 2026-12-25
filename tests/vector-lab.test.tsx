// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { SourceChecker } from '@/components/lesson/SourceChecker';
import { VectorMap } from '@/components/lesson/VectorMap';
import { CASES } from '@/lib/data/source-cases';
import map from '@/lib/data/vector-map.json';
import { checkSource } from '@/lib/source-check';
import { searchAll, searchCells, searchGraph } from '@/lib/vector-map';
import sources from './fixtures/source-check-ref.json';
import ref from './fixtures/vector-map-ref.json';

afterEach(cleanup);

describe('vector map', () => {
  it('agrees with an independent Python version in 36 searches', () => {
    expect(ref).toHaveLength(36);
    for (const r of ref) {
      const q = map.questions[r.q];
      const truth = searchAll(map, q).best;
      const f = r.way === 'cells' ? searchCells(map, q, r.effort) : searchGraph(map, q, r.effort);
      expect(f.compared.length + (r.way === 'cells' ? 9 : 0), JSON.stringify(r)).toBe(r.compared);
      expect(truth.filter((i) => f.best.includes(i)).length).toBe(r.found);
    }
  });
  it('is exact when every cell is searched', () => {
    for (const q of map.questions) expect(searchCells(map, q, 9).best).toEqual(searchAll(map, q).best);
  });
  it('shows the trade-off', () => {
    render(<VectorMap />);
    const text = () => screen.getByTestId('vector-map').textContent!;
    expect(text()).toContain('2 of the 5 nearest found, with 46 comparisons');
    fireEvent.click(screen.getByRole('group', { name: 'Effort' }).children[1]);
    expect(text()).toContain('5 of the 5');
    fireEvent.click(screen.getByRole('button', { name: 'graph (HNSW)' }));
    expect(text()).toContain('2 of the 5');
    fireEvent.click(screen.getByRole('button', { name: 'compare all' }));
    expect(text()).toContain('200 comparisons');
  });
});

describe('source check', () => {
  it('agrees with the notebook for recorded answers', () => {
    expect(sources.length).toBeGreaterThan(25);
    for (const s of sources) expect(checkSource(s.question, s.answer, s.passage).kind, s.answer).toBe(s.kind);
  });
  it('gives the verdicts that the lesson describes', () => {
    expect(CASES.map((c) => checkSource(c.question, c.answer, c.passage).kind)).toEqual(['supported', 'unsure', 'supported', 'missing']);
    expect(CASES.map((c) => c.truth)).toEqual([true, true, false, false]);
  });
  it('reacts to a changed number', () => {
    render(<SourceChecker />);
    const text = () => screen.getByTestId('source-checker').textContent!;
    expect(text()).toContain('Supported');
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'At 150 dpi, the OCR tool found only one of six lines.' } });
    expect(text()).toContain('Not in the passage: 150');
    fireEvent.click(screen.getByRole('button', { name: /back to/ }));
    expect(text()).toContain('The answer is right');
  });
});
