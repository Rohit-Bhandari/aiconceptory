import { describe, expect, it } from 'vitest';
import { applyWindow, windowSql, type WindowFn } from '@/lib/window';

// Expected values from SQLite 3.40 on the same seven orders (keyed by order_id 1..7).
const sqlite: Record<'all' | 'partitioned', Record<WindowFn, (number | null)[]>> = {
  all: {
    row_number: [5, 1, 2, 6, 4, 3, 7],
    rank: [5, 1, 1, 6, 4, 1, 7],
    dense_rank: [3, 1, 1, 4, 2, 1, 5],
    lag: [null, 400, 90, 250, 400, 120, 300],
    running_sum: [250, 1170, 1960, 370, 1470, 770, 1560],
  },
  partitioned: {
    row_number: [3, 1, 2, 2, 1, 1, 2],
    rank: [3, 1, 1, 2, 1, 1, 2],
    dense_rank: [2, 1, 1, 2, 1, 1, 2],
    lag: [null, 250, 400, null, 120, null, 400],
    running_sum: [250, 650, 1050, 120, 420, 400, 490],
  },
};

describe('applyWindow', () => {
  for (const scope of ['all', 'partitioned'] as const) {
    for (const fn of Object.keys(sqlite[scope]) as WindowFn[]) {
      it(`${fn} ${scope === 'all' ? 'over all rows' : 'per customer'} matches SQLite`, () => {
        const rows = applyWindow(fn, scope === 'partitioned');
        const byId = [...rows].sort((a, b) => a.order_id - b.order_id).map((r) => r.result);
        expect(byId).toEqual(sqlite[scope][fn]);
      });
    }
  }

  it('lists rows in window order, grouped by customer when partitioned', () => {
    const rows = applyWindow('rank', true);
    expect(rows.map((r) => r.order_id)).toEqual([2, 3, 1, 5, 4, 6, 7]);
  });
});

describe('windowSql', () => {
  it('writes the OVER clause for each function', () => {
    expect(windowSql('rank', true)).toBe('RANK() OVER (PARTITION BY customer ORDER BY amount DESC)');
    expect(windowSql('row_number', false)).toBe('ROW_NUMBER() OVER (ORDER BY amount DESC, order_id)');
    expect(windowSql('running_sum', true)).toBe('SUM(amount) OVER (PARTITION BY customer ORDER BY order_date)');
  });
});
