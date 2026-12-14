// SQL window functions over a tiny orders table, for the window explorer in lesson 0.5.
// Results match SQLite. Ranking functions order by amount (highest first); LAG and the running
// total order by date. Dates are unique within the table, so the running total has no ties.

export type WindowFn = 'row_number' | 'rank' | 'dense_rank' | 'lag' | 'running_sum';

export interface Order {
  order_id: number;
  customer: string;
  order_date: string;
  amount: number;
}

export interface WindowRow extends Order {
  result: number | null;
}

export const WINDOW_ORDERS: Order[] = [
  { order_id: 1, customer: 'Asha', order_date: '2026-03-01', amount: 250 },
  { order_id: 2, customer: 'Asha', order_date: '2026-03-05', amount: 400 },
  { order_id: 3, customer: 'Asha', order_date: '2026-03-09', amount: 400 },
  { order_id: 4, customer: 'Ben', order_date: '2026-03-02', amount: 120 },
  { order_id: 5, customer: 'Ben', order_date: '2026-03-07', amount: 300 },
  { order_id: 6, customer: 'Chen', order_date: '2026-03-03', amount: 400 },
  { order_id: 7, customer: 'Chen', order_date: '2026-03-08', amount: 90 },
];

const byAmount = (a: Order, b: Order) => b.amount - a.amount || a.order_id - b.order_id;
const byDate = (a: Order, b: Order) => a.order_date.localeCompare(b.order_date);

const usesAmount = (fn: WindowFn) => fn === 'row_number' || fn === 'rank' || fn === 'dense_rank';

export function windowSql(fn: WindowFn, partition: boolean): string {
  const head = {
    row_number: 'ROW_NUMBER()',
    rank: 'RANK()',
    dense_rank: 'DENSE_RANK()',
    lag: 'LAG(amount)',
    running_sum: 'SUM(amount)',
  }[fn];
  const order = fn === 'row_number' ? 'amount DESC, order_id' : usesAmount(fn) ? 'amount DESC' : 'order_date';
  return `${head} OVER (${partition ? 'PARTITION BY customer ' : ''}ORDER BY ${order})`;
}

/** Rows in display order (by customer when partitioned, then in window order), each with its result. */
export function applyWindow(fn: WindowFn, partition: boolean, data: Order[] = WINDOW_ORDERS): WindowRow[] {
  const groups = new Map<string, Order[]>();
  for (const o of data) {
    const key = partition ? o.customer : '';
    groups.set(key, [...(groups.get(key) ?? []), o]);
  }
  const out: WindowRow[] = [];
  for (const key of [...groups.keys()].sort()) {
    const rows = [...groups.get(key)!].sort(usesAmount(fn) ? byAmount : byDate);
    let rank = 0;
    let dense = 0;
    let total = 0;
    rows.forEach((o, i) => {
      const prev = rows[i - 1];
      const tie = prev !== undefined && prev.amount === o.amount;
      if (!tie) {
        rank = i + 1;
        dense += 1;
      }
      total += o.amount;
      const result = {
        row_number: i + 1,
        rank,
        dense_rank: dense,
        lag: prev ? prev.amount : null,
        running_sum: total,
      }[fn];
      out.push({ ...o, result });
    });
  }
  return out;
}
