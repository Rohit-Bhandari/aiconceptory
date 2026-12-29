// Lesson 23.19: how many messages a week, and what is left of the audience after half a year?
export const KINDS = [
  { name: 'fans', share: 0.3, tap: 0.3, annoyed: 0.0006 },
  { name: 'most people', share: 0.5, tap: 0.2, annoyed: 0.002 },
  { name: 'easily annoyed', share: 0.2, tap: 0.12, annoyed: 0.01 },
];
export const WEEKS = 26;
export const MOST = 14;

/** Taps per person and week: the best message comes first, each further one is worth 80% of the one before. */
const taps = (best: number, n: number) => (best * (1 - 0.8 ** n)) / 0.2;
/** Chance to switch everything off within a week: the k-th message annoys k times as much as the first. */
const leaves = (annoyed: number, n: number) => Math.min(1, (annoyed * n * (n + 1)) / 2);

export function halfYear(plan: number[]) {
  let reach = KINDS.map((k) => k.share);
  return Array.from({ length: WEEKS }, () => {
    const week = { reach: reach.reduce((a, b) => a + b), taps: reach.reduce((a, r, i) => a + r * taps(KINDS[i].tap, plan[i]), 0) };
    reach = reach.map((r, i) => r * (1 - leaves(KINDS[i].annoyed, plan[i])));
    return week;
  });
}
const total = (plan: number[]) => halfYear(plan).reduce((a, w) => a + w.taps, 0);

/** The best number for each kind of person, if we send at most `budget` a week on average. */
export function ownNumbers(budget: number) {
  let best = { value: -1, plan: [0, 0, 0] };
  for (let a = 0; a <= MOST; a++)
    for (let b = 0; b <= MOST; b++)
      for (let c = 0; c <= MOST; c++) {
        const plan = [a, b, c];
        if (plan.reduce((s, n, i) => s + n * KINDS[i].share, 0) > budget + 1e-9) continue;
        const value = total(plan);
        if (value > best.value + 1e-12) best = { value, plan };
      }
  return best.plan;
}
export function run(budget: number, personal: boolean) {
  const plan = personal ? ownNumbers(budget) : KINDS.map(() => budget);
  const weeks = halfYear(plan);
  return { plan, weeks, first: weeks[0].taps, last: weeks[WEEKS - 1].taps, total: total(plan), reach: weeks[WEEKS - 1].reach };
}
