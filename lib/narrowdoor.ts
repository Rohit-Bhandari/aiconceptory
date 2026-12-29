// Lesson 23.22: 50 developers, agents that write, and people who have to read it all.
export const DEVS = 50;
export const MOST = 20;
const MINUTES = 7200; // left for agents' changes per week, after reviewing the changes written by people

export function week(x: number, first: boolean, doors: boolean) {
  const written = DEVS * x;
  const bad = first ? 0.18 : 0.35;
  const need = first ? 20 : 30;
  // number, minutes needed, hours of repair if a fault slips through, how sharply people look
  const parts: [number, number, number, number][] = doors ? [[0.6 * written, 5, 2, 0.5], [0.4 * written, need, 14, 1]] : [[written, need, 6.8, 1]];
  const want = parts.reduce((s, [n, m]) => s + n * m, 0);
  const q = want ? Math.min(1, MINUTES / want) : 1;
  const slips = parts.map(([n, , , sharp]) => n * bad * (1 - 0.9 * q * sharp));
  const good = written * (1 - bad);
  return {
    written, good,
    need: written ? want / written : 0,
    has: written ? (want * q) / written : 0,
    slip: slips.reduce((a, b) => a + b, 0),
    gain: good * 1.5 - written * 0.25 - Math.min(want, MINUTES) / 60 - slips.reduce((s, v, i) => s + v * parts[i][2], 0),
  };
}
