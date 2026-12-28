// Lesson 23.3: five invented versions of the suggestions in an audiobook app, and what they change (in % of today; waiting in ms).
export const VERSIONS = [
  { id: 'covers', name: 'Loud covers', starts: 12, minutes: 1, finished: -6, liked: 1, early: 15, complaints: 0, waiting: 0, small: -5, renewals: -3 },
  { id: 'series', name: 'Never-ending series', starts: 3, minutes: 14, finished: 1, liked: -1, early: 0, complaints: 20, waiting: 0, small: -5, renewals: -1.5 },
  { id: 'big', name: 'The big model', starts: 4, minutes: 5, finished: 5, liked: 3, early: -3, complaints: 2, waiting: 400, small: 0, renewals: -0.5 },
  { id: 'fits', name: 'Fits the evening', starts: 2, minutes: 4, finished: 4, liked: 2, early: -4, complaints: 0, waiting: 20, small: 3, renewals: 2.1 },
  { id: 'best', name: 'Only bestsellers', starts: 5, minutes: 3, finished: 3.5, liked: 4, early: 0, complaints: 0, waiting: 0, small: -40, renewals: -0.8 },
] as const;
export type Main = 'starts' | 'minutes' | 'finished' | 'liked';
export type Guard = 'early' | 'complaints' | 'waiting' | 'small';
const breaks: Record<Guard, (v: number) => boolean> = {
  early: (v) => v > 5, complaints: (v) => v > 5, waiting: (v) => v > 100, small: (v) => v < -10,
};
/** The best version by the main number among those that break none of the chosen guardrails. */
export function ship(main: Main, guards: Guard[]) {
  const rows = VERSIONS.map((v) => ({ ...v, stoppedBy: guards.filter((g) => breaks[g](v[g])) }));
  const winner = rows.filter((v) => !v.stoppedBy.length).reduce((a, b) => (b[main] > a[main] ? b : a));
  return { rows, winner };
}
