const SMALL = new Set(
  'a an the of in on at to for is are was were be it its this that and or as by with from after before when if we you i they not no do does did has have had our your their which what how many much per each one can will would than then so but there here about into out up over only also'.split(' '),
);

export const wordsOf = (t: string) => new Set((t.toLowerCase().match(/[a-z0-9]+(?:\.[0-9]+)?/g) ?? []).filter((w) => !SMALL.has(w)).map((w) => w.replace(/s+$/, '')));
export const numbersOf = (t: string) => new Set(t.replace(/(?<=\d),(?=\d{3})/g, '').match(/\d+(?:\.\d+)?/g) ?? []);

export type Verdict = { kind: 'supported' | 'unsure' | 'missing'; missing: string[]; share: number };

/** Does every number of the answer occur in the passage (or the question), and at least 60% of its words? */
export function checkSource(question: string, answer: string, passage: string): Verdict {
  const known = new Set([...numbersOf(question), ...numbersOf(passage)]);
  const missing = [...numbersOf(answer)].filter((n) => !known.has(n)).sort();
  const words = [...wordsOf(answer)];
  const inside = wordsOf(passage);
  const share = words.filter((w) => inside.has(w)).length / Math.max(1, words.length);
  return { kind: missing.length ? 'missing' : share >= 0.6 ? 'supported' : 'unsure', missing, share };
}
