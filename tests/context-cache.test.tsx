// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { CacheLimit } from '@/components/lesson/CacheLimit';
import { ContextOrSearch } from '@/components/lesson/ContextOrSearch';
import raw from '@/lib/data/cache-limit.json';
import { served } from '@/lib/cache-limit';
import { cheapest, costs, fits } from '@/lib/context-or-search';
import ref from './fixtures/cache-limit-ref.json';

afterEach(cleanup);
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

describe('context or search', () => {
  // The same numbers as in the notebook, in cents for one question about 150,000 tokens.
  it.each([
    [1, 30.02, 34.76, 0.64],
    [3, 30.02, 29.89, 0.64],
    [10, 30.02, 18.01, 0.64],
    [60, 30.02, 3.25, 0.64],
    [600, 30.02, 3.02, 0.64],
  ])('agrees with Python for %i questions per hour', (perHour, everything, kept, search) => {
    const c = costs(150_000, perHour);
    expect(100 * c.everything).toBeCloseTo(everything, 2);
    expect(100 * c.kept).toBeCloseTo(kept, 2);
    expect(100 * c.search).toBeCloseTo(search, 2);
  });
  it('knows what fits, and when no search is needed', () => {
    expect([fits(150_000), fits(750_000), fits(10_000_000)]).toEqual(['yes', 'tight', 'no']);
    expect(cheapest(1500, 60)).toBe('kept');
    expect(cheapest(150_000, 600)).toBe('search');
  });
  it('gives advice for each situation', () => {
    render(<ContextOrSearch />);
    const text = () => screen.getByTestId('context-or-search').textContent!;
    expect(text()).toMatch(/^Search\./);
    click('the whole document');
    expect(text()).toContain('keep it in the cache');
    click('1');
    expect(text()).toContain('the cache does not pay off');
    click('20,000');
    expect(text()).toContain('Work in parts');
    click('3');
    click('single facts');
    expect(text()).toContain('No search needed');
  });
});

describe('cache limit', () => {
  it('agrees with the counts from Python', () => {
    expect(ref).toHaveLength(12);
    for (const r of ref) {
      const s = served(raw.cases, r.limit / 100, r.check);
      expect([s.right, s.wrong], JSON.stringify(r)).toEqual([r.right, r.wrong]);
    }
  });
  it('shows what the lesson says', () => {
    render(<CacheLimit />);
    const text = () => screen.getByTestId('cache-limit').textContent!;
    expect(text()).toContain('7 right');
    expect(text()).toContain('More wrong than right');
    const slider = screen.getByRole('slider');
    fireEvent.change(slider, { target: { value: '85' } });
    expect(text()).toContain('20 right (of 46 possible) and 23 wrong');
    fireEvent.change(slider, { target: { value: '75' } });
    expect(text()).toContain('38 right (of 46 possible) and 34 wrong');
    fireEvent.click(screen.getByRole('checkbox'));
    expect(text()).toContain('34 right (of 46 possible) and 1 wrong');
    fireEvent.change(slider, { target: { value: '99' } });
    expect(text()).toContain('0 right');
  });
});
