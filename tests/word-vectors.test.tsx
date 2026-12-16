// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Explorer } from '@/components/lesson/WordVectors';
import { WordSpace, senseGap, type WordVectorData } from '@/lib/word-vectors';
import raw from '@/lib/data/word-vectors.json';
import ref from './fixtures/word-vectors-ref.json';

// Reference: tests/fixtures/word-vectors-ref.json, computed in float64 with NumPy from the same stored int8 GloVe
// vectors; the BERT similarities come from bert-base-uncased in PyTorch (scratchpad export72.py).
const data = raw as WordVectorData;
const R = ref as unknown as { neighbours: Record<string, [string, number][]>; analogies: Record<string, [string, number][]> };
const space = new WordSpace(data);

afterEach(cleanup);

describe('word vectors match NumPy', { timeout: 60000 }, () => {
  it('has 2,500 words of 50 numbers', () => {
    expect(data.words).toHaveLength(2500);
    expect(data.dim).toBe(50);
  });

  for (const [w, expected] of Object.entries(R.neighbours)) {
    it(`nearest neighbours of ${w}`, () => {
      const got = space.neighbours(w, expected.length);
      expect(got.map((s) => s.word)).toEqual(expected.map((e) => e[0]));
      got.forEach((s, i) => expect(s.score).toBeCloseTo(expected[i][1], 10));
    });
  }

  for (const [q, expected] of Object.entries(R.analogies)) {
    it(`analogy ${q}`, () => {
      const [a, b, c] = q.split(' ');
      const got = space.analogy(a, b, c, expected.length);
      expect(got.map((s) => s.word)).toEqual(expected.map((e) => e[0]));
      got.forEach((s, i) => expect(s.score).toBeCloseTo(expected[i][1], 10));
    });
  }

  it('BERT: layer 0 cannot tell the senses apart, deeper layers can', () => {
    for (const c of Object.values(data.contexts)) {
      expect(c.sims).toHaveLength(13);
      const g0 = senseGap(c, 0);
      const g8 = senseGap(c, 8);
      expect(Math.abs(g0.same - g0.different)).toBeLessThan(0.03);
      expect(g8.same - g8.different).toBeGreaterThan(0.1);
      c.sims[5].forEach((row, i) => expect(row[i]).toBeCloseTo(1, 3));
    }
  });
});

describe('WordVectors widget', { timeout: 60000 }, () => {
  it('shows neighbours, analogies and the layer slider', () => {
    render(<Explorer data={data} />);
    expect(screen.getByTestId('neighbours').querySelectorAll('li')).toHaveLength(8);
    expect(screen.getByTestId('analogy').textContent).toContain('queen');
    fireEvent.click(screen.getByRole('button', { name: 'man : doctor :: woman' }));
    expect(screen.getByTestId('analogy').querySelector('li')?.textContent).toContain('nurse');
    fireEvent.change(screen.getByLabelText('Analogy word c'), { target: { value: 'zzzz' } });
    expect(screen.getByText(/Not among the 2,500 words: zzzz/)).toBeTruthy();

    fireEvent.change(screen.getByLabelText('Layer'), { target: { value: '0' } });
    expect(screen.getByRole('status').textContent).toMatch(/all six uses look alike/);
    fireEvent.change(screen.getByLabelText('Layer'), { target: { value: '12' } });
    const g = senseGap(data.contexts.bank, 12);
    expect(screen.getByTestId('gap').textContent).toBe(`Same sense: ${g.same.toFixed(2)}. Different sense: ${g.different.toFixed(2)}.`);
  });
});
