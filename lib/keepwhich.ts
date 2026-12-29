export type Flag = 'error' | 'thumb' | 'dear';
export const GROUPS: { id: string; name: string; n: number; bad: boolean; flag?: Flag }[] = [
  { id: 'plain', name: 'Fine', n: 94_500, bad: false },
  { id: 'harmless', name: 'Fine, with an error on the way', n: 2_000, bad: false, flag: 'error' },
  { id: 'long', name: 'Fine, just long', n: 1_000, bad: false, flag: 'dear' },
  { id: 'crash', name: 'Broke off', n: 900, bad: true, flag: 'error' },
  { id: 'angry', name: 'Customer pressed “bad”', n: 700, bad: true, flag: 'thumb' },
  { id: 'loop', name: 'Went round in circles', n: 400, bad: true, flag: 'dear' },
  { id: 'silent', name: 'Wrong price, nobody noticed', n: 500, bad: true },
];
export const TOTAL = GROUPS.reduce((s, g) => s + g.n, 0);
export const BUDGET = 2_000;

/** Expected numbers. `random` percent of the budget are drawn blindly from everything, the rest from the flagged ones. */
export function keep(random: number, on: Record<Flag, boolean>) {
  const flagged = GROUPS.filter((g) => g.flag && on[g.flag]);
  const pool = flagged.reduce((s, g) => s + g.n, 0);
  const blind = (BUDGET * random) / 100 / TOTAL;
  const aimed = pool ? Math.min(1, (BUDGET * (1 - random / 100)) / pool) : 0;
  const rows = GROUPS.map((g) => ({ ...g, kept: g.n * (1 - (1 - blind) * (1 - (flagged.includes(g) ? aimed : 0))) }));
  const sum = (f: (r: (typeof rows)[number]) => number) => rows.reduce((s, r) => s + f(r), 0);
  const kept = sum((r) => r.kept);
  const found = sum((r) => (r.bad ? r.kept : 0));
  // how certain is the weighted estimate? What carries no flag is only known from the blind draw.
  const rest = GROUPS.filter((g) => !flagged.includes(g));
  const size = rest.reduce((s, g) => s + g.n, 0);
  const p = rest.reduce((s, g) => s + (g.bad ? g.n : 0), 0) / size;
  const plusMinus = blind ? (1.96 * size * Math.sqrt((p * (1 - p)) / (size * blind))) / TOTAL : null;
  return { rows, kept, found, silent: rows.find((r) => r.id === 'silent')!.kept, raw: kept ? found / kept : null, truth: sum((r) => (r.bad ? r.n : 0)) / TOTAL, plusMinus };
}
