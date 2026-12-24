// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { PositionExplorer } from '@/components/lesson/PositionExplorer';
import { TransformerCalculator } from '@/components/lesson/TransformerCalculator';
import { MODELS, applyRope, countFlops, countParams, dot, sinusoidal } from '@/lib/transformer';
import ref from './fixtures/transformer-ref.json';

// Reference: PyTorch for the sinusoidal table and FLOPs (FlopCounterMode), the transformers library for RoPE and for the
// parameter counts of real model classes; the original Transformer is torch.nn.Transformer plus one shared 37,000-word embedding.
afterEach(cleanup);

describe('positions match PyTorch and transformers', () => {
  it('sinusoidal encodings', () => {
    [0, 1, 7, 50, 199].forEach((p, i) => sinusoidal(p, 16).forEach((x, j) => expect(x).toBeCloseTo(ref.pe[i][j], 10)));
  });

  it('RoPE scores (the library rotates in float32)', () => {
    for (const r of ref.rope) expect(dot(applyRope(r.q, r.m, r.base), applyRope(r.k, r.n, r.base))).toBeCloseTo(r.score, 5);
  });

  it('RoPE scores depend only on the distance', () => {
    const { q, k } = ref.rope[0];
    const at = (m: number, n: number) => dot(applyRope(q, m), applyRope(k, n));
    expect(at(1003, 1000)).toBeCloseTo(at(3, 0), 9);
    expect(at(4, 0)).not.toBeCloseTo(at(3, 0), 3);
  });
});

describe('sizes match real models', () => {
  for (const m of MODELS)
    it(m.name, () => {
      const p = countParams(m.config);
      expect(p.total).toBe((ref.counts as Record<string, number>)[m.id]);
    });

  it('GPT-2 FLOPs match PyTorch', () => {
    for (const [T, f] of Object.entries(ref.flops)) expect(countFlops(MODELS[1].config, Number(T)).total).toBe(f);
  });
});

describe('PositionExplorer', { timeout: 60000 }, () => {
  it('keeps the RoPE score when both tokens move and changes it with the distance', () => {
    render(<PositionExplorer />);
    const score = () => screen.getByTestId('rope-score').textContent;
    const first = score();
    fireEvent.change(screen.getByLabelText('Query position'), { target: { value: '173' } });
    expect(score()).toBe(first);
    fireEvent.change(screen.getByLabelText('Key is behind by'), { target: { value: '4' } });
    expect(score()).not.toBe(first);
    fireEvent.change(screen.getByLabelText('Position'), { target: { value: '0' } });
    expect(screen.getByTestId('pe-row').textContent).toMatch(/0\.00, 1\.00, 0\.00, 1\.00/);
  });
});

describe('TransformerCalculator', { timeout: 60000 }, () => {
  it('shows presets, custom shapes and the context limit', () => {
    render(<TransformerCalculator />);
    expect(screen.getByTestId('total').textContent).toBe('124,439,808');
    expect(screen.getByTestId('flops').textContent).toMatch(/292 billion operations: 87% .* 13%/);
    fireEvent.change(screen.getByLabelText('Tokens read'), { target: { value: '4' } });
    expect(screen.getByRole('status').textContent).toMatch(/only 1,024 learned positions/);
    fireEvent.change(screen.getByLabelText('Model'), { target: { value: 'llama3-8b' } });
    expect(screen.getByTestId('total').textContent).toBe('8,030,261,248');
    fireEvent.change(screen.getByLabelText('Decoder layers'), { target: { value: '16' } });
    expect((screen.getByLabelText('Model') as HTMLSelectElement).value).toBe('custom');
    expect(Number(screen.getByTestId('total').textContent?.replaceAll(',', ''))).toBeLessThan(5e9);
  });
});
