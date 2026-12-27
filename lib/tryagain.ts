// Lesson 19.1: three agents that all solve 75% on average, spread differently over the tasks.
export const PROFILES = {
  same: { label: 'Every task: 75%', rates: [0.75, 0.75, 0.75, 0.75] },
  mixed: { label: 'Half: always. Half: 50%', rates: [1, 1, 0.5, 0.5] },
  split: { label: 'Three quarters: always. The rest: never', rates: [1, 1, 1, 0] },
} as const;
export type Profile = keyof typeof PROFILES;

const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

/** Share of tasks solved at least once (pass@k) and every time (pass^k) in k tries. */
export function tries(profile: Profile, k: number) {
  const rates = PROFILES[profile].rates as readonly number[];
  return { once: mean(rates.map((p) => 1 - (1 - p) ** k)), always: mean(rates.map((p) => p ** k)) };
}
