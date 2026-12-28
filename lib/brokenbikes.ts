// Lesson 23.4: what a bike-sharing company would learn about broken bikes from different labels. All numbers are invented.
export const KINDS = [
  { id: 'centre', name: 'Bikes in the centre', broken: 0.04, tried: 0.95, press: 0.03, quick: 0.7, sent: 0.1 },
  { id: 'edge', name: 'At the edge of town', broken: 0.12, tried: 0.3, press: 0.03, quick: 0.7, sent: 0.01 },
  { id: 'brakes', name: 'With old brakes', broken: 0.08, tried: 0.9, press: 0.01, quick: 0.1, sent: 0.02 },
] as const;
export const QUICK_FINE = 0.02; // a bike that is fine, brought back at once because somebody changed their mind
export const FOUND = 0.5; // of the bikes that the old rule sends to the workshop, this share is broken
export const BACK_NEXT_DAY = 0.3; // share of workshop reports that have arrived after one day
export type Source = 'button' | 'quick' | 'workshop' | 'random';
export type Unknown = 'fine' | 'leave';

export function learned(source: Source, unknown: Unknown, days: 1 | 14) {
  const back = days === 1 ? BACK_NEXT_DAY : 1;
  const rows = KINDS.map((k) => {
    let share: number;
    if (source === 'button') share = k.broken * k.press * (unknown === 'fine' ? k.tried : 1);
    else if (source === 'quick') share = (k.broken * k.quick + (1 - k.broken) * QUICK_FINE) * (unknown === 'fine' ? k.tried : 1);
    else if (source === 'workshop') share = FOUND * back * (unknown === 'fine' ? k.sent : 1);
    else share = k.broken * back;
    return { id: k.id, name: k.name, truth: k.broken, share };
  });
  const top = Math.max(...rows.map((r) => r.share));
  const first = rows.filter((r) => r.share > top - 1e-9);
  return { rows, first: first.map((r) => r.id), found: Math.round((100 * first.reduce((a, r) => a + r.truth, 0)) / first.length) };
}
