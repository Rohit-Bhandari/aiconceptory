import { READ } from './cache-cost';

/** Prices in dollars. Input: 2 dollars for one million tokens. Writing into the cache costs 1.25 times as much, reading a tenth. */
export const PRICE = 2 / 1e6;
export const WRITE = 1.25;
export const LIFETIME = 300; // seconds, refreshed with each use
export const FOUND = 3000; // tokens that the search puts into the prompt
export const QUESTION = 100;
export const SEARCH = 0.0002; // dollars for one search with embedding and reranker
export const WINDOW = 1_000_000;
export const USABLE = 0.5; // share of the window that we want to use at most
export const TOKENS_PER_PAGE = 500;

export type Way = 'everything' | 'kept' | 'search';

/** Cost of the input in dollars for one question. Requests arrive by chance (Poisson). */
export function costs(document: number, perHour: number): Record<Way, number> {
  const warm = 1 - Math.exp((-perHour / 3600) * LIFETIME);
  return {
    everything: (document + QUESTION) * PRICE,
    kept: (document * (warm * READ + (1 - warm) * WRITE) + QUESTION) * PRICE,
    search: (Math.min(FOUND, document) + QUESTION) * PRICE + SEARCH,
  };
}

export function fits(document: number): 'yes' | 'tight' | 'no' {
  if (document > WINDOW) return 'no';
  return document > WINDOW * USABLE ? 'tight' : 'yes';
}

/** The cheapest way among those that are possible. */
export function cheapest(document: number, perHour: number): Way {
  if (fits(document) !== 'yes') return 'search';
  const c = costs(document, perHour);
  return (Object.keys(c) as Way[]).reduce((a, b) => (c[b] < c[a] ? b : a));
}

/** The advice for one situation. `whole`: the questions need the whole document. */
export function advice(document: number, perHour: number, whole: boolean): string {
  const size = fits(document);
  if (size === 'no') return whole ? 'It does not fit. Work in parts: ask chapter by chapter, then combine the results.' : 'It does not fit into a window of one million tokens. Search.';
  if (size === 'tight') return whole ? 'It fits, but only just. Test the quality at this length, or work in parts.' : 'It fits, but only just. The search is safer, cheaper and faster.';
  const c = costs(document, perHour);
  if (whole) return `A search sees only a few pieces. Take the whole document${c.kept < c.everything ? ', and keep it in the cache' : '. With so few questions, the cache does not pay off'}.`;
  return cheapest(document, perHour) === 'search' ? 'Search. The whole document costs more, and brings nothing for single facts.' : 'No search needed. The document is short: simply send all of it.';
}
