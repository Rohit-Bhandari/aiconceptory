// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ChunkExplorer } from '@/components/lesson/ChunkExplorer';
import { EmbeddingPicker } from '@/components/lesson/EmbeddingPicker';
import { fixedChunks, headingChunks, holds, sentenceChunks, words } from '@/lib/chunker';
import { QUESTIONS, TEXT } from '@/lib/data/chunk-text';
import models from '@/lib/data/embedding-models.json';
import { showBytes, vectorGigabytes } from '@/lib/vector-memory';
import ref from './fixtures/chunker-ref.json';

afterEach(cleanup);

const cutters: Record<string, (n: number) => ReturnType<typeof fixedChunks>> = {
  'fixed size': (n) => fixedChunks(TEXT, n),
  'fixed, with overlap': (n) => fixedChunks(TEXT, n, Math.floor(n / 4)),
  sentences: (n) => sentenceChunks(TEXT, n),
  headings: (n) => headingChunks(TEXT, n),
};

describe('chunker', () => {
  it('agrees with an independent Python version in 76 cases', () => {
    expect(ref).toHaveLength(76);
    for (const r of ref) {
      const c = cutters[r.way](r.size);
      expect(c.length, `${r.way} ${r.size}`).toBe(r.chunks);
      expect(QUESTIONS.map((q) => c.some((x) => holds(x, q.needs)))).toEqual(r.good);
    }
  });
  it('loses no word', () => {
    expect(fixedChunks(TEXT, 13).map((c) => c.text).join(' ')).toBe(words(TEXT).join(' '));
    const plain = words(TEXT.replace(/^#+ /gm, '')).join(' ');
    expect(sentenceChunks(TEXT, 30).map((c) => c.text).join(' ')).toBe(plain);
  });
  it('shows what headings change', () => {
    render(<ChunkExplorer />);
    const text = () => screen.getByTestId('chunk-explorer').textContent!;
    expect(text()).toContain('0 of 4');
    fireEvent.click(screen.getByRole('button', { name: 'headings' }));
    expect(text()).toContain('4 of 4');
    fireEvent.click(screen.getByRole('button', { name: 'fixed size' }));
    fireEvent.change(screen.getByRole('slider'), { target: { value: '80' } });
    expect(text()).toContain('3 of 4');
  });
});

describe('embedding models', () => {
  it('calculates memory', () => {
    expect(vectorGigabytes(10_000_000, 1024)).toBeCloseTo(40.96);
    expect(vectorGigabytes(10_000_000, 1024, 1 / 8)).toBeCloseTo(1.28);
    expect([0.0154, 1.54, 41, 4096].map(showBytes)).toEqual(['15 MB', '1.5 GB', '41 GB', '4.1 TB']);
  });
  it('has the numbers that the lesson quotes', () => {
    expect(models.map((m) => m.scores.Hindi)).toEqual([1.4, 7.4, 90.1, 67.1]);
    expect(models.map((m) => (m.science as Record<string, number>)[String(m.size)])).toEqual([73.5, 77.3, 72.6, 77.3]);
  });
  it('switches case and vector length', () => {
    render(<EmbeddingPicker />);
    const text = () => screen.getByTestId('embedding-picker').textContent!;
    expect(text()).toContain('E5 small multilingual93.9 (best)');
    expect(text()).toContain('41 GB');
    fireEvent.click(screen.getByRole('button', { name: 'scientific papers' }));
    fireEvent.click(screen.getByRole('button', { name: 'first 128' }));
    expect(text()).toContain('57.6');
    expect(text()).not.toContain('41 GB');
    expect(text()).toContain('5.1 GB');
  });
});
