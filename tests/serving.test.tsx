// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { BatchGrid, WORKLOADS } from '@/components/lesson/BatchGrid';
import { METHODS, QuantLab } from '@/components/lesson/QuantLab';
import { SpecReplay } from '@/components/lesson/SpecReplay';
import { schedule } from '@/lib/batching';
import { speedup, tokensPerRound } from '@/lib/speculative';
import quant from '@/lib/data/quantised.json';
import spec from '@/lib/data/speculative.json';
import batchRef from './fixtures/batching-ref.json';
import specRef from './fixtures/speculative-ref.json';

afterEach(cleanup);

describe('batching', () => {
  it('matches an independent calculation for 66 cases', () => {
    for (const c of batchRef) {
      for (const kind of ['fixed', 'continuous'] as const) {
        const s = schedule(c.lengths, c.places, kind === 'continuous');
        expect([s.steps, s.finished]).toEqual(c[kind]);
        expect(s.rows.flat().filter((r) => r !== null)).toHaveLength(c.lengths.reduce((a, b) => a + b, 0));
      }
    }
  });
  it('shows that continuous batches need fewer steps', () => {
    render(<BatchGrid />);
    const text = () => screen.getByTestId('batch-grid').textContent!;
    expect(text()).toContain(`${schedule(WORKLOADS[0].lengths, 4, false).steps} steps`);
    fireEvent.click(screen.getByRole('button', { name: 'continuous' }));
    expect(text()).toContain(`${schedule(WORKLOADS[0].lengths, 4, true).steps} steps`);
  });
});

describe('quantisation data', () => {
  it('is complete, and rounded values have at most 2^bits levels per scale', () => {
    expect(quant.runs).toHaveLength(4 * 3 + 3 * 2);
    for (const r of quant.runs) {
      expect(r.values).toHaveLength(32);
      if (r.method !== 'AWQ') expect(new Set(r.values).size, `${r.bits} ${r.method}`).toBeLessThanOrEqual(2 ** r.bits);
    }
    const loss = (b: number, m: string) => quant.runs.find((r) => r.bits === b && r.method === m)!.loss;
    expect(loss(4, 'AWQ')).toBeLessThan(loss(4, METHODS[2]));
    expect(loss(4, METHODS[2])).toBeLessThan(loss(4, METHODS[0]));
  });
  it('switches method and falls back when a method was not run', () => {
    render(<QuantLab />);
    const text = () => screen.getByTestId('quant-lab').textContent!;
    expect(text()).toContain('Broken');
    fireEvent.click(screen.getByRole('button', { name: 'AWQ' }));
    expect(text()).toContain('A small loss');
    fireEvent.click(screen.getByRole('button', { name: '8' }));
    expect(text()).toContain('Practically unchanged');
    expect((screen.getByRole('button', { name: 'AWQ' }) as HTMLButtonElement).disabled).toBe(true);
  });
});

describe('speculative decoding', () => {
  it('formula matches a simulation', () => {
    for (const r of specRef) expect(tokensPerRound(r.a, r.k) / r.tokens).toBeCloseTo(1, 1);
    expect(tokensPerRound(1, 4)).toBe(5);
    expect(speedup(0.9, 8, 0.05)).toBeCloseTo(4.38, 2);
    expect(speedup(0.5, 8, 0.4)).toBeLessThan(1);
  });
  it('both drafts give the same text for each task', () => {
    const text = (i: number) => (spec[i].rounds as unknown as [string[], string][]).map(([a, b]) => a.join('') + b).join('');
    for (const task of ['write a story', 'rewrite code']) {
      const [a, b] = spec.map((r, i) => [r.task, i] as const).filter(([t]) => t === task).map(([, i]) => text(i));
      const n = Math.min(a.length, b.length);
      expect(a.slice(0, n)).toBe(b.slice(0, n));
    }
  });
  it('shows the replay', () => {
    render(<SpecReplay />);
    const text = () => screen.getByTestId('spec-replay').textContent!;
    expect(text()).toContain('32 passes');
    fireEvent.click(screen.getByRole('button', { name: 'rewrite code' }));
    fireEvent.click(screen.getByRole('button', { name: /copy/ }));
    expect(text()).toContain('23 passes');
  });
});
