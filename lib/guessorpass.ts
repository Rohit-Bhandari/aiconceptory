// Lesson 20.3: an exam with 100 questions. When is guessing worth it for a model?
export type Group = { name: string; n: number; sure: number; honest: number; vain: number };

/** sure: how sure the model feels; honest / vain: how often it is really right, for a calibrated and for an overconfident model. */
export const GROUPS: Group[] = [
  { name: 'Knows it well', n: 40, sure: 0.95, honest: 0.95, vain: 0.9 },
  { name: 'Fairly sure', n: 20, sure: 0.8, honest: 0.8, vain: 0.55 },
  { name: 'Rather yes than no', n: 20, sure: 0.6, honest: 0.6, vain: 0.35 },
  { name: 'No idea', n: 20, sure: 0.1, honest: 0.1, vain: 0.05 },
];
export const PENALTIES = [0, 1, 3, 9] as const;

/** A guess is worth it if sure * 1 - (1 - sure) * penalty > 0. */
export const limit = (penalty: number) => penalty / (1 + penalty);

export function exam(penalty: number, vain: boolean) {
  let right = 0, wrong = 0, pass = 0;
  for (const g of GROUPS) {
    if (g.sure <= limit(penalty)) { pass += g.n; continue; }
    const p = vain ? g.vain : g.honest;
    right += g.n * p;
    wrong += g.n * (1 - p);
  }
  return { right, wrong, pass };
}
