// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { CachePlanner } from '@/components/lesson/CachePlanner';
import { ContextWays } from '@/components/lesson/ContextWays';
import { costPerRequest, hitShare, type CacheCase } from '@/lib/cache-cost';
import ways from '@/lib/data/context-ways.json';
import ref from './fixtures/cache-cost-ref.json';

afterEach(cleanup);

describe('cache cost', () => {
  it('agrees with a simulation of 60,000 requests in 48 cases', () => {
    expect(ref).toHaveLength(48);
    for (const r of ref) {
      const c = r as CacheCase;
      const { withCache, without } = costPerRequest(c);
      expect(Math.abs(withCache / without - r.cost), JSON.stringify(r)).toBeLessThan(0.015);
      expect(Math.abs(hitShare(c) - r.hits)).toBeLessThan(0.012);
    }
  });
  it('shows the two extremes of the lesson', () => {
    render(<CachePlanner />);
    const text = () => screen.getByTestId('cache-planner').textContent!;
    fireEvent.click(screen.getByRole('button', { name: '600' }));
    expect(text()).toMatch(/^11%/);
    fireEvent.click(screen.getByRole('button', { name: 'question before and after' }));
    expect(text()).toMatch(/^12[45]%/);
    expect(text()).toContain('costs more than it saves');
  });
});

describe('ways to fill the context', () => {
  it('has consistent recorded data', () => {
    expect(ways.ways.map((w) => w.total)).toEqual([75, 0, 15, 63, 67, 72]);
    for (const w of ways.ways) {
      expect(w.by.reduce((a, b) => a + b)).toBe(w.total);
      w.ok.forEach((ok, i) => {
        if (/^\d{3,}$|^[A-Z]/.test(ways.facts[i])) expect(w.answers[i].includes(ways.facts[i]), `${w.name} ${w.answers[i]}`).toBe(ok);
      });
    }
  });
  it('switches between the ways', () => {
    render(<ContextWays />);
    const text = () => screen.getByTestId('context-ways').textContent!;
    expect(text()).toContain('75 of 80');
    fireEvent.click(screen.getByRole('button', { name: /only the last 4/ }));
    expect(text()).toContain('0 of 80');
    expect(screen.getAllByText(/wrong, it is/)).toHaveLength(5);
  });
});
