// Lesson 19.5: in the middle of a run, is it cheaper to stay with the large model, to switch, or to send a helper?
// Prices in euros per million tokens: reading for the first time (and storing), reading again from the cache, writing.
export const LARGE = { store: 6.25, again: 0.5, write: 25 };
export const SMALL = { store: 1.25, again: 0.1, write: 5 };
type Price = typeof LARGE;
export const NEW = 1300; // new tokens per step: a tool answer, and the model's own words
export const OUT = 300; // of these, written by the model

export const CONTEXTS = [20_000, 50_000, 100_000, 200_000];
export const STEPS = [1, 2, 3, 5, 10, 20];
export const FACTORS = [1, 2, 4];

/** Cost in cents of n steps. `cached`: is the text so far already in this model's cache? */
export function steps(p: Price, context: number, n: number, cached: boolean): number {
  let micro = 0;
  for (let i = 0; i < n; i++) {
    const before = context + i * NEW;
    micro += before * (i === 0 && !cached ? p.store : p.again) + NEW * p.store + OUT * p.write;
  }
  return micro / 10_000;
}
export const stay = (context: number, n: number) => steps(LARGE, context, n, true);
export const change = (context: number, n: number, factor: number) => steps(SMALL, context, n * factor, false);
/** The large model writes a note of 600 tokens, the helper works from 3,000, the large one reads 400 tokens of result. */
export function helper(context: number, n: number, factor: number): number {
  const note = (context * LARGE.again + 600 * LARGE.write) / 10_000;
  const back = ((context + 600) * LARGE.again + 400 * LARGE.store + OUT * LARGE.write) / 10_000;
  return note + steps(SMALL, 3000, n * factor, false) + back;
}
