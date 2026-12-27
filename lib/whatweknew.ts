// Lesson 21.6: which value belongs into a training row? Days are decimal: 20.75 is the evening of day 20.
export const COMPLAINTS = [
  { happened: 3.5, arrived: 3.5 },
  { happened: 10.5, arrived: 12.5 }, // a letter, entered two days later
  { happened: 20.58, arrived: 20.58 }, // at 2 in the afternoon
  { happened: 28.5, arrived: 28.5 },
];
export const TODAY = 31;
export const ROWS = [
  { t: 5.4, label: 'Day 5, morning' },
  { t: 11.4, label: 'Day 11, morning' },
  { t: 20.75, label: 'Day 20, evening' },
  { t: 25.4, label: 'Day 25, morning' },
];
export type How = 'today' | 'happened' | 'known';

const count = (cut: number, onlyArrived: boolean) => COMPLAINTS.filter((c) => c.happened < cut && c.happened >= cut - 30 && (!onlyArrived || c.arrived < cut)).length;

/** The live store is refreshed at midnight with everything that has arrived by then. */
export const live = (t: number) => count(Math.floor(t), true);

export function trainingValue(t: number, how: How, nightly: boolean): number {
  if (how === 'today') return count(TODAY, true);
  return count(nightly ? Math.floor(t) : t, how === 'known');
}
