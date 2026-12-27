// Lesson 19.4: 1,000 runs, 60 of them bad. You can read 20. Where do you look?
export const KINDS = {
  loop: 'Goes round in circles',
  error: 'Ignored an error of a tool',
  misread: 'Misunderstood the person',
  silent: 'Says “done”, but nothing happened',
} as const;
export type Kind = keyof typeof KINDS;

// marked = how many of the 1,000 runs the signal marks; hits = how many bad runs of each kind are among them
export const WAYS = {
  random: { label: 'At random', marked: 1000, hits: { loop: 12, error: 18, misread: 14, silent: 16 } },
  steps: { label: 'More than 20 steps', marked: 40, hits: { loop: 12, error: 4, misread: 0, silent: 0 } },
  toolError: { label: 'A tool reported an error', marked: 90, hits: { loop: 6, error: 18, misread: 0, silent: 0 } },
  again: { label: 'The person asks the same again', marked: 50, hits: { loop: 3, error: 6, misread: 14, silent: 0 } },
  check: { label: 'Says “booked”, but no booking exists', marked: 22, hits: { loop: 0, error: 6, misread: 0, silent: 16 } },
} as const;
export type Way = keyof typeof WAYS;
export type Plan = Record<Way, number>;
export const TOTAL = 20;

/** Expected number of bad runs of each kind among the runs that you read. */
export function expected(plan: Plan): Record<Kind, number> {
  const out = { loop: 0, error: 0, misread: 0, silent: 0 };
  for (const w of Object.keys(WAYS) as Way[])
    for (const k of Object.keys(KINDS) as Kind[]) out[k] += (plan[w] * WAYS[w].hits[k]) / WAYS[w].marked;
  return out;
}
export const sum = (p: Record<string, number>) => Object.values(p).reduce((a, b) => a + b, 0);
