// Lesson 23.7: what it costs to search photos of spare parts. Rough prices and invented quality numbers.
export const NUMBERS = 768; // per vector
export const LINKS = 130; // bytes per vector for the graph
export const PRICE = { memory: 5, ssd: 0.1, object: 0.025 } as const; // dollars per GB and month
export const COPIES = 2; // everything in memory or on SSD is kept twice
export type Count = 1e6 | 4e7 | 4e8 | 4e9;
export type Size = 'full' | 'byte' | 'pq';
export type Originals = 'ssd' | 'object' | 'gone';
const BYTES = { full: NUMBERS * 4, byte: NUMBERS, pq: 96 } as const;
const ALONE = { full: 98, byte: 95, pq: 72 } as const; // of 100 true neighbours, found without looking at the originals
const SORTED = { full: 98, byte: 98, pq: 96 } as const; // ... and when the best 200 are sorted again with the originals

export function bill(count: Count, size: Size, originals: Originals) {
  const gb = (bytes: number) => (count * bytes) / 1e9;
  const memory = gb(BYTES[size] + LINKS) * COPIES;
  const keep = size === 'full' ? 0 : originals === 'ssd' ? gb(BYTES.full) * COPIES * PRICE.ssd : originals === 'object' ? gb(BYTES.full) * PRICE.object : 0;
  const again = size !== 'full' && originals !== 'gone';
  return {
    memory,
    dollars: memory * PRICE.memory + keep,
    found: again ? SORTED[size] : ALONE[size],
    ms: 4 + (again ? (originals === 'ssd' ? 4 : 90) : 0),
  };
}
