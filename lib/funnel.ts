// Lesson 23.6: three million knitting patterns, ten places, 150 milliseconds. All numbers are invented.
export const LIMIT = 150;
const FOUND = { one: { 200: 0.38, 1000: 0.61, 5000: 0.8 }, three: { 200: 0.55, 1000: 0.82, 5000: 0.93 } } as const;
export const HEAVY = 0.8; // share of the good ones among its candidates that the large model puts on the page
export type Candidates = 200 | 1000 | 5000;
export type Sketch = { sources: 'one' | 'three'; candidates: Candidates; light: boolean; scored: 50 | 200 | 1000 };

export function funnel({ sources, candidates, light, scored }: Sketch) {
  const large = light ? Math.min(scored, candidates) : candidates;
  const first = FOUND[sources][candidates];
  const kept = Math.pow(large / candidates, 0.06);
  const time = {
    rest: 25 + 8, // network, features, tidying up the page
    search: 20 + candidates * 0.002 + (sources === 'three' ? 5 : 0),
    light: light ? candidates * 0.004 : 0,
    large: large * 0.3,
  };
  const total = time.rest + time.search + time.light + time.large;
  return { large, first, kept, time, total, page: first * kept * HEAVY, fits: total <= LIMIT };
}
