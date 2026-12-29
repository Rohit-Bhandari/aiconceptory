// Lesson 23.5: eight weeks to predict tomorrow's guests at an outdoor pool. All numbers are invented.
export const WORK = [
  { id: 'rule', name: 'Rule: like the same weekday last week', weeks: 0.5 },
  { id: 'weather', name: 'Add the weather forecast', weeks: 1 },
  { id: 'holidays', name: 'Add school holidays', weeks: 0.5 },
  { id: 'counters', name: 'Repair the counters at the entrance', weeks: 1.5 },
  { id: 'events', name: 'Ask the pools about events', weeks: 1 },
  { id: 'trees', name: 'Train boosted trees', weeks: 2 },
  { id: 'deep', name: 'Train a deep network', weeks: 6 },
  { id: 'watch', name: 'Alarm, and the rule as a spare', weeks: 1 },
] as const;
export type Work = (typeof WORK)[number]['id'];
export const BUDGET = 8;
export const NOISE = 90; // guests per day that nobody can predict

/** How far off the prediction is per day, in the test and in August, when a counter breaks. */
export function plan(done: Work[]) {
  const has = (w: Work) => done.includes(w);
  const learns = has('trees') || has('deep');
  const weekday = has('rule') || learns ? 0 : 150;
  const weather = !has('weather') ? 120 : learns ? 0 : 30;
  const holidays = has('holidays') ? 0 : 60;
  const events = has('events') ? 0 : 50;
  const counters = has('counters') ? 0 : has('deep') ? 65 : 45;
  const together = learns ? 0 : 35;
  const test = NOISE + weekday + weather + holidays + events + counters + together;
  const august = test + (has('watch') ? 10 : 160);
  const weeks = WORK.filter((w) => has(w.id)).reduce((a, w) => a + w.weeks, 0);
  return { weeks, test, august, fits: weeks <= BUDGET };
}
