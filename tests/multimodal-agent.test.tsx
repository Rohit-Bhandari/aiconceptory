// @vitest-environment jsdom
import { existsSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { AgentRun } from '@/components/lesson/AgentRun';
import { PageHeat } from '@/components/lesson/PageHeat';
import runs from '@/lib/data/agent-runs.json';
import heat from '@/lib/data/page-heat.json';
import { limited, type AgentCase } from '@/lib/agent-run';
import { best, decode, score, type HeatCase } from '@/lib/page-heat';
import runRef from './fixtures/agent-runs-ref.json';
import heatRef from './fixtures/page-heat-ref.json';

afterEach(cleanup);

describe('page heat map', () => {
  const cases = heat as HeatCase[];
  it('agrees with the exact values from Python', () => {
    expect(heatRef).toHaveLength(9);
    for (const r of heatRef) {
      const c = cases[r.case];
      const page = c.pages[r.page];
      const sim = decode(page, c.words.length);
      expect(score(sim, page)).toBeCloseTo(r.score, 1);
      r.best.forEach(([word, value], w) => {
        expect(c.words[w]).toBe(word);
        expect(Math.abs(best(sim[w], page.cols).value - (value as number))).toBeLessThan(0.003);
      });
      expect(existsSync(`public/lessons/page-heat/${page.file}`), page.file).toBe(true);
    }
  });
  it('shows the legend for "emergency", and the lost case', () => {
    render(<PageHeat />);
    const text = () => screen.getByTestId('page-heat').textContent!;
    expect(text()).toContain('“emergency”');
    expect(text()).toContain('This page wins.');
    fireEvent.click(screen.getByRole('button', { name: 'Chart' }));
    expect(text()).toContain('“energy”');
    expect(text()).toContain('“Aldra: cables” wins');
    fireEvent.click(screen.getByRole('button', { name: /Aldra: cables/ }));
    expect(text()).toContain('This page wins.');
  });
});

describe('agent run', () => {
  const cases = runs as AgentCase[];
  it('agrees with the recorded runs for all limits', () => {
    expect(runRef).toHaveLength(30);
    for (const r of runRef) {
      const l = limited(cases[r.case], r.allowed);
      expect([l.rounds.length, l.ending.text, l.ending.ok, l.stopped, l.tokens], JSON.stringify(r)).toEqual([r.rounds, r.answer, r.ok, r.stopped, r.tokens]);
    }
  });
  it('needs three rounds for the keeper, and fails for the vet of the wolves', () => {
    render(<AgentRun />);
    const text = () => screen.getByTestId('agent-run').textContent!;
    const rounds = (n: string) => fireEvent.click(screen.getByRole('button', { name: n }));
    expect(text()).toContain('Wrong.');
    rounds('3');
    expect(text()).toContain('14:00. Right.');
    rounds('6');
    expect(text()).toContain('stops by itself after 3 rounds');
    fireEvent.click(screen.getByRole('button', { name: 'Vet of the wolves' }));
    expect(text()).toContain('Answer: not found. Wrong.');
    expect(text()).toMatch(/Moreau”\. Right\./);
  });
});
