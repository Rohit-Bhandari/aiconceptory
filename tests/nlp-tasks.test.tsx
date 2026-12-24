// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { NerScorer } from '@/components/lesson/NerScorer';
import { ModelFamilies } from '@/components/lesson/ModelFamilies';
import { FillBlank, ITEMS } from '@/components/lesson/FillBlank';
import { DATA, RerankExplorer } from '@/components/lesson/RerankExplorer';
import { scoreTags, spans } from '@/lib/ner';
import { duration, firstRight, rerank } from '@/lib/rerank';
import ref from './fixtures/ner-ref.json';

// Reference: the seqeval library on 60 random tag sequences. The blanks and reranking scores are real model outputs
// (bert-base-uncased, gpt2, all-MiniLM-L6-v2, ms-marco-MiniLM-L6-v2).
afterEach(cleanup);

describe('entity scoring matches seqeval', () => {
  it('spans', () => {
    for (const r of ref) expect(spans(r.gold).map((s) => [s.type, s.start, s.end])).toEqual(r.spans);
  });
  it('precision, recall and F1', () => {
    for (const r of ref) {
      const s = scoreTags(r.gold, r.pred);
      expect(s.precision).toBeCloseTo(r.precision, 10);
      expect(s.recall).toBeCloseTo(r.recall, 10);
      expect(s.f1).toBeCloseTo(r.f1, 10);
    }
  });
});

describe('NerScorer', { timeout: 60000 }, () => {
  it('one wrong word costs an entity; all-O scores zero', () => {
    render(<NerScorer />);
    expect(screen.getByTestId('Words tagged right').textContent).toBe('90%');
    expect(screen.getByTestId('Entity F1').textContent).toBe('67%');
    fireEvent.change(screen.getByLabelText('Predicted tag for Connor'), { target: { value: 'I-PER' } });
    expect(screen.getByTestId('Entity F1').textContent).toBe('100%');
    fireEvent.click(screen.getByRole('button', { name: 'Says O to everything' }));
    expect(screen.getByTestId('Words tagged right').textContent).toBe('40%');
    expect(screen.getByTestId('Entity F1').textContent).toBe('0%');
    fireEvent.click(screen.getByRole('button', { name: 'Split in two' }));
    expect(screen.getByTestId('Entity precision').textContent).toBe('50%');
  });
});

describe('ModelFamilies and FillBlank', { timeout: 60000 }, () => {
  it('draws the right masks', () => {
    const { container } = render(<ModelFamilies />);
    const seen = () => [...container.querySelectorAll('rect')].filter((r) => r.getAttribute('data-sees') === 'true').length;
    expect(seen()).toBe(36);
    fireEvent.click(screen.getByRole('button', { name: 'Decoder-only' }));
    expect(seen()).toBe(21);
    fireEvent.click(screen.getByRole('button', { name: 'Encoder-decoder' }));
    expect(seen()).toBe(36 + 10 + 24);
  });

  it('BERT uses the words after the blank', () => {
    expect(ITEMS[0].bert[0][0]).toBe('bird');
    expect(ITEMS[0].gpt2.map((g) => g[0])).not.toContain('bird');
    render(<FillBlank />);
    fireEvent.change(screen.getByLabelText(/Pick a sentence/), { target: { value: '3' } });
    expect(screen.getByText('france')).toBeTruthy();
  });
});

describe('RerankExplorer', { timeout: 60000 }, () => {
  it('candidates come in bi-encoder order and each has a right answer', () => {
    for (const q of DATA.queries) {
      expect(q.candidates).toHaveLength(50);
      q.candidates.slice(1).forEach((c, i) => expect(c.bi).toBeLessThanOrEqual(q.candidates[i].bi));
      expect(firstRight(q.candidates)).toBeGreaterThan(0);
      expect(rerank(q.candidates, 0)).toEqual(q.candidates);
    }
  });

  it('reranking moves the answer up, unless it was never a candidate', () => {
    render(<RerankExplorer />);
    const c = DATA.queries[0].candidates;
    const [was, now] = [firstRight(c), firstRight(rerank(c, 50))];
    expect(was).toBeGreaterThan(5);
    expect(now).toBeLessThan(was);
    expect(screen.getByRole('status').textContent).toContain(`position ${was} for the bi-encoder and ${now} after`);
    fireEvent.click(screen.getByRole('button', { name: '5' }));
    expect(screen.getByRole('status').textContent).toMatch(/never saw it/);
    expect(screen.getByTestId('cost').textContent).toMatch(/6 hours.*100 ms/);
  });

  it('formats durations', () => {
    expect([duration(5), duration(500), duration(51_830), duration(1e7), duration(1e9)]).toEqual(['5.0 ms', '500 ms', '52 seconds', '3 hours', '12 days']);
  });
});
