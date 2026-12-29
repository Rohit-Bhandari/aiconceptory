import { afterEach, describe, expect, it, vi } from 'vitest';
import { excerpt, searchSite, type SearchIndex, type SearchText } from '@/lib/site-search';
import { fetchOnce } from '@/lib/fetch-once';

const index: SearchIndex = {
  lessons: [
    { url: '/learn/a/trees', title: 'Decision trees', description: 'Split the data.', crumbs: ['Classical ML'], headings: [['gini', 'Gini impurity'], ['pruning', 'Pruning a tree']] },
    { url: '/learn/a/attention', title: 'Attention', description: 'Which word looks at which.', crumbs: ['Deep learning'], headings: [['heads', 'Many heads']] },
  ],
  questions: [[0, 'q3', 'How many beehives fit on the roof?'], [1, 'q1', 'Why divide by the root of d_k?']],
};
const text: SearchText = [[0, 1, 'A tree that is too deep learns the noise by heart.'], [1, -1, 'Déjà vu: attention is a weighted mean.']];

describe('searchSite', () => {
  it('finds interview questions and links to them', () => {
    const hits = searchSite(index, null, 'beehives');
    expect(hits.map((h) => h.type)).toEqual(['page', 'text']);
    expect(hits[1].url).toBe('/learn/a/trees#q-q3');
    expect(hits[1].content).toContain('beehives');
  });
  it('puts the lesson with the word in its title first, and finds beginnings of words', () => {
    expect(searchSite(index, text, 'atten')[0].url).toBe('/learn/a/attention');
    expect(searchSite(index, text, 'gini')[1].url).toBe('/learn/a/trees#gini');
  });
  it('lets words be spread over title and heading, but wants all of them', () => {
    expect(searchSite(index, null, 'decision pruning').some((h) => h.url.endsWith('#pruning'))).toBe(true);
    expect(searchSite(index, text, 'gini bananas')).toEqual([]);
    expect(searchSite(index, text, '  ')).toEqual([]);
    expect(searchSite(index, text, '?!')).toEqual([]);
  });
  it('searches the text only once it is there, without minding accents', () => {
    expect(searchSite(index, null, 'noise')).toEqual([]);
    expect(searchSite(index, text, 'noise')[1].url).toBe('/learn/a/trees#pruning');
    expect(searchSite(index, text, 'deja')[1].url).toBe('/learn/a/attention');
  });
  it('escapes Markdown signs and shortens long texts around the hit', () => {
    expect(searchSite(index, null, 'divide')[1].content).toContain('d\\_k');
    const s = excerpt(`${'word '.repeat(100)}needle ${'more '.repeat(100)}`, 'needle');
    expect(s).toContain('needle'); expect(s.length).toBeLessThan(200); expect(s.startsWith('…')).toBe(true);
  });
});

describe('fetchOnce', () => {
  afterEach(() => vi.unstubAllGlobals());
  it('tries again, remembers success and forgets failure', async () => {
    let ok = false, calls = 0;
    vi.stubGlobal('fetch', async () => { calls++; if (!ok) throw new Error('offline'); return new Response('{"a":1}'); });
    await expect(fetchOnce('/x', { tries: 2, waitMs: 1 })).rejects.toThrow('offline');
    expect(calls).toBe(2);
    ok = true;
    expect(await fetchOnce('/x')).toEqual({ a: 1 });
    await fetchOnce('/x');
    expect(calls).toBe(3);
  });
});
