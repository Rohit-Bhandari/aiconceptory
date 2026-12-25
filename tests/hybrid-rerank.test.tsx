// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { FusionExplorer } from '@/components/lesson/FusionExplorer';
import { LateInteraction } from '@/components/lesson/LateInteraction';
import fusion from '@/lib/data/fusion.json';
import late from '@/lib/data/late-interaction.json';
import { fuse } from '@/lib/fusion';
import { bestMatches } from '@/lib/late-interaction';
import fusionRef from './fixtures/fusion-ref.json';
import lateRef from './fixtures/late-interaction-ref.json';

afterEach(cleanup);

describe('rank fusion', () => {
  it('agrees with an independent Python version in 24 settings', () => {
    expect(fusionRef).toHaveLength(24);
    for (const r of fusionRef) {
      const c = fusion[r.case];
      const all = fuse(c.keyword, c.vector, r.k, r.weight);
      expect(all.slice(0, 5).map((x) => x.id), JSON.stringify(r)).toEqual(r.top);
      expect(Math.min(...c.right.map((id) => all.findIndex((x) => x.id === id) + 1))).toBe(r.place);
      expect(all[0].points).toBeCloseTo(r.points, 6);
    }
  });
  it('gives nothing for a list that does not contain the text', () => {
    expect(fuse([7], [9], 60)).toEqual([
      { id: 7, keyword: 1, vector: 0, points: 1 / 61 },
      { id: 9, keyword: 0, vector: 1, points: 1 / 61 },
    ]);
  });
  it('shows what the lesson describes', () => {
    render(<FusionExplorer />);
    const text = () => screen.getByTestId('fusion').textContent!;
    expect(text()).toContain('keywords place 1, vectors place 10, combined place 1');
    fireEvent.click(screen.getByRole('button', { name: 'agreement' }));
    expect(text()).toContain('combined place 2');
    fireEvent.click(screen.getByRole('button', { name: '10' }));
    expect(text()).toContain('combined place 1');
    fireEvent.click(screen.getByRole('button', { name: 'a typo' }));
    expect(text()).toContain('keywords not found, vectors place 1, combined place 2');
    fireEvent.click(screen.getByRole('button', { name: 'double' }));
    expect(text()).toContain('combined place 1');
    expect(screen.getByTestId('fusion-both').textContent).toContain('2/(10+1) = 0.1818');
  });
});

describe('late interaction', () => {
  it('finds the same best words as an independent Python version', () => {
    const passages = late.flatMap((c) => c.passages);
    expect(passages).toHaveLength(lateRef.length);
    passages.forEach((p, i) => {
      const best = bestMatches(p.similar);
      expect(best).toHaveLength(lateRef[i].length);
      best.forEach((b, j) => expect(b.value).toBeCloseTo(lateRef[i][j][1] as number, 1));
      const same = best.filter((b, j) => p.words[b.word].replace(/\W+$/, '') === lateRef[i][j][0]).length;
      expect(same / best.length).toBeGreaterThan(0.85); // the rest are ties after rounding
    });
  });
  it('shows matches and the four totals', () => {
    render(<LateInteraction />);
    const text = () => screen.getByTestId('late-interaction').textContent!;
    expect(text()).toContain('“fishing” fits best to “Anglers”');
    fireEvent.click(screen.getByRole('button', { name: 'permit' }));
    expect(text()).toContain('“permit” fits best to “licence” (0.80)');
    const orders = () => [...screen.getByTestId('late-scores').querySelectorAll('tbody tr')].map((r) => r.lastElementChild!.textContent);
    expect(orders()).toEqual(['right', 'wrong', 'wrong', 'right']);
    fireEvent.change(screen.getByRole('combobox'), { target: { value: '4' } });
    expect(text()).toContain('“price” fits best to “rates”');
    expect(orders()).toEqual(['wrong', 'wrong', 'wrong', 'right']);
  });
});
