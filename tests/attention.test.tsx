// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { AttentionStepper } from '@/components/lesson/AttentionStepper';
import { Explorer, HEADS, type HeadsData } from '@/components/lesson/AttentionHeads';
import { attention } from '@/lib/attention';
import raw from '@/lib/data/attention-heads.json';
import ref from './fixtures/attention-ref.json';

// Reference: torch.nn.functional.scaled_dot_product_attention in float64. The heads are bert-base-uncased and gpt2 attention weights.
const data = raw as unknown as HeadsData;

afterEach(cleanup);

describe('attention matches PyTorch', () => {
  ref.cases.forEach((c, i) => {
    it(`case ${i}: ${c.scale ? 'scaled' : 'unscaled'}${c.causal ? ', causal' : ''}`, () => {
      const r = attention(c.q, c.k, c.v, { scale: c.scale, causal: c.causal });
      r.weights.forEach((row, a) => row.forEach((x, b) => expect(x).toBeCloseTo(c.weights[a][b], 12)));
      r.output.forEach((row, a) => row.forEach((x, b) => expect(x).toBeCloseTo(c.output[a][b], 12)));
    });
  });
});

describe('AttentionStepper', { timeout: 60000 }, () => {
  const weight = (j: number) => Number(screen.getByTestId(`weight-${j}`).textContent);

  it('creature attends to its adjectives, and scaling softens the weights', () => {
    render(<AttentionStepper />);
    expect(weight(0)).toBeCloseTo(weight(1), 3);
    expect(weight(0)).toBeGreaterThan(0.48);
    const scaled = weight(3);
    fireEvent.click(screen.getByLabelText(/Divide by/));
    expect(weight(3)).toBeLessThan(scaled);
    expect(screen.getByRole('status').textContent).toMatch(/fluffy and blue/);
  });

  it('causal mask hides later tokens and edits change the result', () => {
    render(<AttentionStepper />);
    fireEvent.click(screen.getByLabelText('Causal mask'));
    expect(weight(3)).toBe(0);
    fireEvent.click(screen.getByRole('button', { name: 'fluffy' }));
    expect(weight(0)).toBe(1);
    expect(screen.getByRole('status').textContent).toMatch(/only look at itself/);
    fireEvent.click(screen.getByLabelText('Causal mask'));
    expect(weight(0)).toBe(0.25);
    fireEvent.change(screen.getByLabelText('Query number 2'), { target: { value: '5' } });
    expect(weight(2)).toBeGreaterThan(0.9);
    expect(screen.getByRole('status').textContent).toMatch(/attends most to creature/);
    fireEvent.click(screen.getByRole('button', { name: 'Reset numbers' }));
    expect(weight(0)).toBe(0.25);
  });
});

describe('AttentionHeads', { timeout: 60000 }, () => {
  it('has every listed head, rows add up to 1 and GPT-2 never looks ahead', () => {
    for (const h of HEADS)
      for (const s of data[h.model]) {
        const m = s.heads[h.head];
        expect(m).toHaveLength(s.tokens.length);
        m.forEach((row, i) => {
          expect(Math.abs(row.reduce((a, b) => a + b, 0) - 100)).toBeLessThan(8);
          if (h.model === 'gpt2') row.forEach((x, j) => j > i && expect(x).toBe(0));
        });
      }
  });

  it('the pronoun head moves from animal to street when tired becomes wide', () => {
    const weights = (s: number, head: string, to: string) => {
      const { tokens, heads } = data.bert[s];
      return heads[head][tokens.indexOf('it')][tokens.indexOf(to)];
    };
    expect([weights(0, '8.10', 'street'), weights(1, '8.10', 'street')]).toEqual([0, 33]);
    expect(weights(0, '6.10', 'animal')).toBeGreaterThan(weights(0, '6.10', 'street'));
    expect(weights(1, '6.10', 'street')).toBeGreaterThan(weights(1, '6.10', 'animal'));
  });

  it('switches heads, sentences and words', () => {
    render(<Explorer data={data} />);
    expect(screen.getByRole('status').textContent).toMatch(/^it looks at animal \(0\.70\)/);
    fireEvent.change(screen.getByLabelText('Sentence'), { target: { value: '2' } });
    expect(screen.getByRole('status').textContent).toMatch(/^she looks at maria/);
    fireEvent.change(screen.getByLabelText(/^Head/), { target: { value: '5' } });
    expect(screen.getByRole('status').textContent).toMatch(/^told looks at Maria/);
    fireEvent.click(screen.getByRole('button', { name: /^brother/ }));
    expect(screen.getByRole('status').textContent).toMatch(/^brother looks at her/);
  });
});
