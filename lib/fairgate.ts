// Lesson 22.1: a release exam for a model whose answers vary. How often does it stop a harmless change, and let a broken one through?
export type Rule = 'same' | 'all' | 'most';
export const SAME = 0.32; // share of texts that came out identical when asked again (measured, temperature 0)
export const HARMLESS = 0.96; // share of good answers, as before
export const BROKEN = 0.84;
export const NEEDED = 0.9;
export const SIZES = [20, 50, 200] as const;

/** Chance of at least k successes in n independent tries. */
export function atLeast(n: number, k: number, p: number): number {
  let term = (1 - p) ** n;
  let sum = k <= 0 ? term : 0;
  for (let i = 1; i <= n; i++) {
    term *= ((n - i + 1) / i) * (p / (1 - p));
    if (i >= k) sum += term;
  }
  return Math.min(1, sum);
}

/** Chance that a version with this share of good answers passes the exam. */
export function passes(rule: Rule, n: number, good: number): number {
  if (rule === 'same') return SAME ** n;
  if (rule === 'all') return good ** n;
  return atLeast(n, Math.ceil(NEEDED * n - 1e-9), good);
}
