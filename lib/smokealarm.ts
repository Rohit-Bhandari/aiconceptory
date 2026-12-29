// Lesson 23.15: a new trick begins on day 1. Which signal notices it first, and what does it cost until it is stopped?
export const PER_DAY = 40_000; // purchases
export const FRAUDS = 30; // new frauds a day
export const LOSS = 100; // euros each
export const CONCERTS = 400;
export type Signal = 'complaints' | 'random' | 'odd' | 'overall' | 'concert';
export const NEVER = Infinity;

/** Chance that a Poisson number with this mean is at least k. */
export function atLeast(k: number, mean: number) {
  let term = Math.exp(-mean);
  let below = 0;
  for (let i = 0; i < k; i++) {
    below += term;
    term *= mean / (i + 1);
  }
  return Math.max(0, 1 - below);
}
/** The first day on which this signal rings. */
export function day(signal: Signal, spread: boolean) {
  if (signal === 'complaints') {
    let known = 0; // each fraud is reported at some time within 60 days, evenly
    for (let d = 1; ; d++) {
      known += (FRAUDS * Math.min(d - 1, 60)) / 60;
      if (known >= 20) return d;
    }
  }
  if (signal === 'random') return Math.ceil(5 / ((200 * FRAUDS) / PER_DAY)); // 200 checks, five finds are enough
  if (signal === 'odd') return Math.ceil(5 / ((200 * 0.8 * FRAUDS) / 2000)); // 200 of the 2,000 strangest, 8 in 10 frauds are among them
  const normal = signal === 'overall' ? 0.1 * PER_DAY : (0.1 * PER_DAY) / CONCERTS; // one purchase in ten comes from a new device
  const extra = signal === 'overall' ? FRAUDS : FRAUDS / (spread ? 30 : 1);
  return normal + extra >= normal + 4 * Math.sqrt(normal) ? 1 : NEVER;
}
export function run(signals: Signal[], rule: boolean, spread: boolean) {
  const days = signals.map((s) => ({ s, d: day(s, spread) }));
  const noticed = Math.min(...days.map((x) => x.d), NEVER);
  const stopped = noticed + (rule ? 1 : 14);
  const mean = (0.1 * PER_DAY) / CONCERTS;
  const falseAlarms = signals.includes('concert') ? 30 * CONCERTS * atLeast(Math.ceil(mean + 4 * Math.sqrt(mean)), mean) : 0;
  return {
    first: days.find((x) => x.d === noticed && x.d !== NEVER)?.s,
    noticed,
    stopped,
    lost: stopped * FRAUDS * LOSS,
    checks: 200 * signals.filter((s) => s === 'random' || s === 'odd').length,
    falseAlarms,
  };
}
