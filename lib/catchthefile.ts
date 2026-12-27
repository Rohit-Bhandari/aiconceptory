// Lesson 21.3: eight files arrive at the door. Which checks find the broken ones, without stopping the good ones?
export type File = { k: string; name: string; what: string; bad: boolean; rows: number; column: boolean; empty: number; twice: boolean; mean: number };
export const FILES: File[] = [
  { k: 'thin', name: 'Monday', what: 'fine, a quiet day', bad: false, rows: 920, column: true, empty: 0, twice: false, mean: 4.018 },
  { k: 'column', name: 'Tuesday', what: 'column renamed', bad: true, rows: 1010, column: false, empty: 0, twice: false, mean: NaN },
  { k: 'half', name: 'Wednesday', what: 'half of it is missing', bad: true, rows: 480, column: true, empty: 0, twice: false, mean: 4.029 },
  { k: 'grams', name: 'Thursday', what: 'grams, not kilograms', bad: true, rows: 990, column: true, empty: 0, twice: false, mean: 4006.778 },
  { k: 'empty', name: 'Friday', what: 'a quarter has no weight', bad: true, rows: 1005, column: true, empty: 0.251, twice: false, mean: 4.076 },
  { k: 'twice', name: 'Saturday', what: 'every parcel twice', bad: true, rows: 2000, column: true, empty: 0, twice: true, mean: 4.011 },
  { k: 'christmas', name: 'Before Christmas', what: 'fine, just a lot', bad: false, rows: 1600, column: true, empty: 0, twice: false, mean: 4.568 },
  { k: 'scale', name: 'After New Year', what: 'one scale 10% too light', bad: true, rows: 1000, column: true, empty: 0, twice: false, mean: 3.984 },
];
const LAST_WEEK = { rows: 1000, mean: 3.965 };
const LAST_YEAR = { rows: 1560, mean: 4.532 }; // the week before Christmas, a year ago

export type Checks = { schema: boolean; empty: boolean; unique: boolean; limit: number | null; calendar: boolean };

/** Which checks go off for this file? An empty list means: it goes through. */
export function alarms(f: File, c: Checks): string[] {
  const out: string[] = [];
  if (c.schema && !f.column) out.push('schema');
  if (c.empty && f.empty > 0.02) out.push('empty');
  if (c.unique && f.twice) out.push('unique');
  if (c.limit !== null) {
    const usual = c.calendar && f.k === 'christmas' ? LAST_YEAR : LAST_WEEK;
    if (Math.abs(f.rows / usual.rows - 1) > c.limit) out.push('rows');
    if (Math.abs(f.mean / usual.mean - 1) > c.limit) out.push('mean'); // without a column: NaN, and no alarm
  }
  return out;
}

export function score(c: Checks) {
  const stopped = FILES.filter((f) => alarms(f, c).length > 0);
  return { caught: stopped.filter((f) => f.bad).length, wrong: stopped.filter((f) => !f.bad).length, bad: FILES.filter((f) => f.bad).length };
}
