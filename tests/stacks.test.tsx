// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { CostCalculator } from '@/components/lesson/CostCalculator';
import { StackPicker } from '@/components/lesson/StackPicker';
import { ownServers, providerPrice } from '@/lib/serving-cost';
import { pickStack, type Need } from '@/lib/stack-choice';
import ref from './fixtures/serving-cost-ref.json';

afterEach(cleanup);

describe('choosing a stack', () => {
  const all: Need[] = [];
  for (const place of ['laptop', 'cpu', 'nvidia', 'gpu'] as const)
    for (const users of ['one', 'some', 'many'] as const)
      for (const provider of [true, false]) for (const shared of [true, false]) for (const goal of ['easy', 'speed'] as const) all.push({ place, users, provider, shared, goal });

  it('keeps its own rules for all 96 cases', () => {
    expect(all).toHaveLength(96);
    for (const n of all) {
      const p = pickStack(n);
      const why = JSON.stringify([n, p.name]);
      expect(p.why.length, why).toBeGreaterThan(1);
      if (p.name === 'TensorRT-LLM') expect(n.place, why).toBe('nvidia');
      if (p.name === 'Ollama') expect(n.place, why).toBe('laptop');
      if (['vLLM', 'SGLang', 'TensorRT-LLM'].includes(p.name)) expect(['nvidia', 'gpu'], why).toContain(n.place);
      if (p.name.startsWith('No engine')) expect(n.provider && n.users === 'one', why).toBe(true);
      if (!n.provider) expect(p.name, why).not.toContain('No engine');
      if (['laptop', 'cpu'].includes(n.place) && n.users === 'many') expect(p.also, why).toMatch(/GPU/);
    }
    expect(new Set(all.map((n) => pickStack(n).name)).size).toBe(6);
  });
  it('reacts to clicks', () => {
    render(<StackPicker />);
    const text = () => screen.getByTestId('stack-picker').textContent!;
    expect(text()).toContain('vLLM');
    fireEvent.click(screen.getByRole('button', { name: 'my computer' }));
    expect(text()).toContain('Ollama');
    fireEvent.click(screen.getByRole('button', { name: 'full control and speed' }));
    expect(text()).toContain('llama.cpp');
  });
});

describe('cost', () => {
  it('matches a separate calculation for 36 workloads', () => {
    expect(ref).toHaveLength(36);
    for (const r of ref) {
      expect(providerPrice(r).total).toBeCloseTo(r.one, 10);
      const own = ownServers(r);
      expect([own.gpus, own.perMonth]).toEqual([r.gpus, r.month]);
      expect(own.busy).toBeCloseTo(r.busy, 10);
    }
  });
  it('gives the prices of the notebook', () => {
    expect(100 * providerPrice({ read: 8000, written: 300, cached: 0.75, perDay: 1 }).total).toBeCloseTo(0.41, 3);
    expect(100 * providerPrice({ read: 300_000, written: 4000, cached: 0.9, perDay: 1 }).total).toBeCloseTo(7.7, 3);
  });
  it('the calculator reacts to the cache', () => {
    render(<CostCalculator />);
    const text = () => screen.getByTestId('cost-calculator').textContent!;
    expect(text()).toContain('0.95 cents');
    fireEvent.click(screen.getByRole('button', { name: '75%' }));
    expect(text()).toContain('0.41 cents');
    fireEvent.click(screen.getByRole('button', { name: 'agent with 20 steps' }));
    expect(text()).toContain('cents');
  });
});
