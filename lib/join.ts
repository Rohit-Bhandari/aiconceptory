// A small table join for the join explorer (lessons 0.3 and 0.5).
// Row order follows pandas' DataFrame.merge: inner and left keep the left table's order,
// right keeps the right table's order, and outer sorts by the key.

export type Cell = string | number | null;
export type Row = Record<string, Cell>;
export type JoinHow = 'inner' | 'left' | 'right' | 'outer';
export type Origin = 'both' | 'left_only' | 'right_only';

export interface JoinedRow {
  row: Row;
  origin: Origin;
}

export const CUSTOMERS: Row[] = [
  { customer_id: 1, name: 'Asha', city: 'Mumbai' },
  { customer_id: 2, name: 'Ben', city: 'Pune' },
  { customer_id: 3, name: 'Chen', city: 'Delhi' },
  { customer_id: 4, name: 'Dana', city: 'Mumbai' },
];

export const ORDERS: Row[] = [
  { order_id: 101, customer_id: 1, amount: 250 },
  { order_id: 102, customer_id: 1, amount: 400 },
  { order_id: 103, customer_id: 3, amount: 120 },
  { order_id: 104, customer_id: 5, amount: 90 },
];

function columns(rows: Row[], on: string): string[] {
  const seen = new Set<string>();
  for (const r of rows) for (const k of Object.keys(r)) if (k !== on) seen.add(k);
  return [...seen];
}

export function merge(left: Row[], right: Row[], on: string, how: JoinHow): JoinedRow[] {
  const leftCols = columns(left, on);
  const rightCols = columns(right, on);
  const build = (key: Cell, l: Row | null, r: Row | null): Row => {
    const out: Row = { [on]: key };
    for (const c of leftCols) out[c] = l ? (l[c] ?? null) : null;
    for (const c of rightCols) out[c] = r ? (r[c] ?? null) : null;
    return out;
  };

  const out: JoinedRow[] = [];
  if (how === 'right') {
    for (const r of right) {
      const matches = left.filter((l) => l[on] === r[on]);
      if (matches.length === 0) out.push({ row: build(r[on], null, r), origin: 'right_only' });
      for (const l of matches) out.push({ row: build(r[on], l, r), origin: 'both' });
    }
    return out;
  }

  for (const l of left) {
    const matches = right.filter((r) => r[on] === l[on]);
    if (matches.length === 0 && how !== 'inner') out.push({ row: build(l[on], l, null), origin: 'left_only' });
    for (const r of matches) out.push({ row: build(l[on], l, r), origin: 'both' });
  }
  if (how === 'outer') {
    const leftKeys = new Set(left.map((l) => l[on]));
    for (const r of right) if (!leftKeys.has(r[on])) out.push({ row: build(r[on], null, r), origin: 'right_only' });
    // Stable sort by key, so rows sharing a key keep their order.
    out.sort((a, b) => Number(a.row[on]) - Number(b.row[on]));
  }
  return out;
}
