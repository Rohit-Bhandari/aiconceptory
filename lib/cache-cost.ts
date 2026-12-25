/** Expected cost of a prompt with a shared part, for requests that arrive by chance (Poisson). */
export type Layout = 'fixed' | 'clock' | 'question';

export interface CacheCase {
  layout: Layout;
  /** Tokens that are the same in every request. */
  shared: number;
  perHour: number;
  /** Lifetime of the cache in seconds, refreshed with each use. */
  lifetime: number;
  /** Price for writing, relative to a normal token. */
  write: number;
}

export const READ = 0.1;
export const CLOCK = 20; // tokens for the current time, to the minute
export const QUESTION = 100;

export function hitShare({ layout, perHour, lifetime }: CacheCase): number {
  if (layout === 'question') return 0;
  const rate = perHour / 3600;
  if (layout === 'fixed') return 1 - Math.exp(-rate * lifetime);
  const perMinute = rate * 60; // only requests within the same minute share a beginning
  return 1 - (1 - Math.exp(-perMinute)) / perMinute;
}

/** Cost of one request in tokens of normal price. */
export function costPerRequest(c: CacheCase): { withCache: number; without: number } {
  const hit = hitShare(c);
  const factor = hit * READ + (1 - hit) * c.write;
  const question = c.layout === 'question' ? 2 * QUESTION : QUESTION; // before and after the text
  const without = c.shared + question + (c.layout === 'question' ? 0 : CLOCK);
  if (c.layout === 'fixed') return { withCache: c.shared * factor + CLOCK * c.write + QUESTION, without };
  if (c.layout === 'clock') return { withCache: (c.shared + CLOCK) * factor + QUESTION, without };
  return { withCache: (c.shared + QUESTION) * c.write + QUESTION, without };
}
