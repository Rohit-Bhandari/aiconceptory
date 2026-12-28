// Lesson 22.5: twelve releases, and what a gate lets through. Invented numbers, as whole tenths of a point.
export const REAL = [-8, 3, -9, -7, 2, -10, 5, -9, -40, -8, 4, -9]; // what each release really changes
const LUCK = [4, -6, 3, -2, -9, 5, 2, -4, 3, 6, -7, 1]; // luck in each exam
export const START = 900;
export type Compare = 'previous' | 'start';
export type Release = { let: boolean; quality: number; real: number };

/** Runs all twelve releases through the gate. `tolerance` in tenths of a point. */
export function year(compare: Compare, tolerance: number): Release[] {
  let live = START;
  let liveScore = START;
  return REAL.map((real, i) => {
    const seen = live + real + LUCK[i];
    const ok = seen >= (compare === 'previous' ? liveScore : START) - tolerance;
    if (ok) {
      live += real;
      liveScore = seen;
    }
    return { let: ok, quality: live / 10, real };
  });
}
