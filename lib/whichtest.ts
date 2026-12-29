// Lesson 23.9: three changes, four ways to test them. Invented numbers, in percent more finished jobs.
export type Change = 'photo' | 'order' | 'fee';
export type Design = 'people' | 'mixed' | 'hours' | 'cities';
export const TRUTH = { photo: 2, order: 2, fee: 3 } as const;
// what the test would show on average. null: cannot be tested this way
const SHOWS: Record<Change, Record<Design, number | null>> = {
  photo: { people: 2, mixed: null, hours: 2, cities: 2 },
  order: { people: 6, mixed: 2, hours: 2.6, cities: 2 },
  fee: { people: 0.2, mixed: null, hours: 0.4, cities: 3 },
};
const WOBBLE = { people: 1, mixed: 0.14, hours: 1.6, cities: 2.5 } as const; // standard error after one week

export function result(change: Change, design: Design, weeks: number) {
  const shows = SHOWS[change][design];
  if (shows === null) return null;
  const half = (1.96 * WOBBLE[design]) / Math.sqrt(weeks);
  const low = shows - half;
  const high = shows + half;
  const verdict = low <= 0 ? 'unclear' : design === 'mixed' ? 'direction' : Math.abs(shows - TRUTH[change]) > 1 ? 'wrong' : 'right';
  return { shows, low, high, verdict } as const;
}
