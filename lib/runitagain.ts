// Lesson 21.2: three nights of a pipeline. One order comes late, one comes twice, one night is run twice.
export type Order = { id: string; day: number; amount: number; arrives: number };
export const EVENTS: Order[] = [
  { id: 'A', day: 1, amount: 10, arrives: 1 },
  { id: 'B', day: 1, amount: 5, arrives: 1 },
  { id: 'C', day: 1, amount: 8, arrives: 2 }, // late: the shop had no internet
  { id: 'D', day: 2, amount: 7, arrives: 2 },
  { id: 'D', day: 2, amount: 7, arrives: 2 }, // sent twice
  { id: 'E', day: 3, amount: 9, arrives: 3 },
];
export const NIGHTS = [1, 2, 2, 3]; // night 2 reports an error after writing, and is started again
export const TRUTH: Record<number, number> = { 1: 23, 2: 7, 3: 9 };

export type Mode = 'append' | 'replace' | 'merge';
export type Options = { mode: Mode; back: boolean; unique: boolean };

const once = (rows: Order[]) => rows.filter((r, i) => rows.findIndex((x) => x.id === r.id) === i);

/** What stands in the result table after all nights, summed up by day. */
export function run({ mode, back, unique }: Options): Record<number, number> {
  let table: Order[] = [];
  for (const night of NIGHTS) {
    if (mode === 'replace') {
      // calculate whole days again, from everything that has arrived so far
      const days = back ? [night - 1, night] : [night];
      const raw = EVENTS.filter((e) => e.arrives <= night && days.includes(e.day));
      table = [...table.filter((r) => !days.includes(r.day)), ...(unique ? once(raw) : raw)];
    } else {
      const from = back ? night - 1 : night;
      const fresh = EVENTS.filter((e) => e.arrives >= from && e.arrives <= night);
      const rows = unique ? once(fresh) : fresh;
      table = mode === 'append' ? [...table, ...rows] : [...table.filter((r) => !rows.some((x) => x.id === r.id)), ...once(rows)];
    }
  }
  const sum: Record<number, number> = { 1: 0, 2: 0, 3: 0 };
  for (const r of table) sum[r.day] += r.amount;
  return sum;
}
