// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Explorer, type EmbedSearchData } from '@/components/lesson/EmbeddingSearch';
import { cosine, fromBase64, meanPrecisionAtK, shiftImage, toVectors, topK, type Vec } from '@/lib/embed-search';
import raw from '@/lib/data/embed-search.json';
import ref from './fixtures/embed-search-ref.json';

// Reference: tests/fixtures/embed-search-ref.json, computed in float64 with NumPy from the same stored bytes
// (scratchpad export63.py, which also trains the two networks in PyTorch).
const data = raw as EmbedSearchData;
type Ref = Record<string, { top5: [number, number][][]; p5: number }>;
const R = ref as unknown as Ref;

afterEach(cleanup);

const images = toVectors(fromBase64(data.images), 784, false) as Uint8Array[];
const emb = (b64: string) => toVectors(fromBase64(b64), data.dim, true) as Int8Array[];
const feats: Record<string, [Vec[], Vec[]]> = {
  pixels: [images, images.map((im) => shiftImage(im, 3))],
  plain: [emb(data.emb.plain), emb(data.emb.plainShifted)],
  aug: [emb(data.emb.aug), emb(data.emb.augShifted)],
};

describe('embed-search maths matches NumPy', () => {
  it('has 120 items, 12 per class, 32-number embeddings', () => {
    expect(data.labels).toHaveLength(120);
    expect(images).toHaveLength(120);
    expect(emb(data.emb.aug)).toHaveLength(120);
    for (let c = 0; c < 10; c++) expect(data.labels.filter((l) => l === c)).toHaveLength(12);
  });

  it('cosine of a vector with itself is 1, and int8 values are read as signed', () => {
    const v = emb(data.emb.plain)[0];
    expect(cosine(v, v)).toBeCloseTo(1, 12);
    expect(Math.min(...Array.from(v))).toBeLessThan(0);
  });

  for (const name of ['pixels', 'plain', 'aug']) {
    for (const [qi, qname] of [
      [0, 'orig'],
      [1, 'shifted'],
    ] as const) {
      it(`${name} / ${qname}: top 5 neighbours and scores for all 120 queries`, () => {
        const [gallery, shifted] = feats[name];
        const queries = qi === 0 ? gallery : shifted;
        const expected = R[`${name}/${qname}`];
        queries.forEach((q, i) => {
          const got = topK(q, gallery, 5, i);
          expect(got.map((h) => h.index)).toEqual(expected.top5[i].map((h) => h[0]));
          got.forEach((h, j) => expect(h.score).toBeCloseTo(expected.top5[i][j][1], 10));
        });
        expect(meanPrecisionAtK(queries, gallery, data.labels, 5)).toBeCloseTo(expected.p5, 12);
      });
    }
  }
});

describe('EmbeddingSearch widget', () => {
  // jsdom has no canvas; the thumbnails skip drawing when getContext returns null.
  beforeAll(() => {
    HTMLCanvasElement.prototype.getContext = (() => null) as never;
  });

  it('shows 5 neighbours and the precision table, and reacts to the controls', () => {
    render(<Explorer data={data} />);
    expect(screen.getByTestId('hits').querySelectorAll('li')).toHaveLength(5);
    const rows = screen.getByTestId('p5-table').querySelectorAll('tbody tr');
    expect(rows).toHaveLength(3);
    expect(rows[1].textContent).toContain(R['plain/orig'].p5.toFixed(2));
    expect(rows[2].textContent).toContain(R['aug/shifted'].p5.toFixed(2));

    const first = R['plain/orig'].top5[0].filter((h) => data.labels[h[0]] === data.labels[0]).length;
    expect(screen.getByTestId('p-query').textContent).toBe(`${first} of 5`);

    fireEvent.click(screen.getByLabelText(/Move the query/));
    expect(screen.getByRole('status').textContent).toMatch(/never learned that a shifted shoe/);
    fireEvent.click(screen.getByLabelText('Embedding trained with shifted images'));
    expect(screen.getByRole('status').textContent).toMatch(/shifted queries still work/);
    fireEvent.change(screen.getByLabelText('Query class'), { target: { value: '8' } });
    expect(screen.getByRole('img', { name: /^Query: Bag/ })).toBeTruthy();
  });
});
