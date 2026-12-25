// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { CacheCalculator } from '@/components/lesson/CacheCalculator';
import { NextToken, RULES } from '@/components/lesson/NextToken';
import { bytesPerToken, CACHE_MODELS, plan } from '@/lib/kv-cache';
import data from '@/lib/data/next-token.json';
import ref from './fixtures/kv-cache-ref.json';

afterEach(cleanup);

describe('KV cache size', () => {
  it('matches the cache that transformers builds for each model', () => {
    for (const r of ref) {
      const m = CACHE_MODELS.find((x) => x.name === r.model)!;
      expect(bytesPerToken(m) * r.tokens).toBe(r.bytes);
      expect(m.weights).toBe(r.weights);
    }
  });
  it('gives the numbers of the notebook', () => {
    const m = CACHE_MODELS[1];
    expect([2000, 8000, 32000, 128000].map((n) => plan(m, 80, n, 16).texts)).toEqual([213, 53, 13, 3]);
    expect([2000, 8000, 32000, 128000].map((n) => plan(m, 24, n, 16).texts)).toEqual([21, 5, 1, 0]);
    expect(plan(m, 80, 128000, 8).texts).toBe(6);
  });
  it('the calculator reacts, and says when a model is too large', () => {
    render(<CacheCalculator />);
    const text = () => screen.getByTestId('cache-calculator').textContent!;
    expect(text()).toContain('5 texts fit');
    fireEvent.click(screen.getByRole('button', { name: '32,000' }));
    expect(text()).toContain('1 text fits');
    fireEvent.click(screen.getByRole('button', { name: 'Llama 3.3 70B' }));
    expect(text()).toContain('does not fit');
    fireEvent.click(screen.getByRole('button', { name: '4 × 80 GB' }));
    expect(text()).toMatch(/\d+ texts fit/);
  });
});

describe('next token', () => {
  const combos = data.combos as Record<string, { p: number[]; kept: number; draws: string[] }>;
  it('has consistent data for every setting', () => {
    expect(Object.keys(combos)).toHaveLength(3 * 4 * RULES.length);
    for (const [key, c] of Object.entries(combos)) {
      const sum = c.p.reduce((a, b) => a + b, 0);
      expect(sum, key).toBeLessThanOrEqual(1.0001);
      expect(c.draws).toHaveLength(10);
      if (key.endsWith('top-k')) expect(c.kept).toBe(40);
      if (c.kept <= 8) expect(sum, key).toBeCloseTo(1, 3);
    }
    // the best token keeps its rank, and heat makes it less likely
    for (const s of [0, 1, 2]) expect(combos[`${s}|0.5|none`].p[0]).toBeGreaterThan(combos[`${s}|2|none`].p[0]);
  });
  it('shows how many tokens are left', () => {
    render(<NextToken />);
    const text = () => screen.getByTestId('next-token').textContent!;
    expect(text()).toContain('49,152 tokens');
    fireEvent.click(screen.getByRole('button', { name: 'top-p = 0.9' }));
    expect(text()).toContain('1,551 tokens');
    fireEvent.click(screen.getByRole('button', { name: /Once upon a/ }));
    expect(text()).toContain('3 tokens');
    fireEvent.click(screen.getByRole('button', { name: 'min-p = 0.1' }));
    expect(text()).toContain('1 token can');
  });
});
