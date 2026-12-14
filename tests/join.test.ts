import { describe, expect, it } from 'vitest';
import { CUSTOMERS, ORDERS, merge, type JoinHow } from '@/lib/join';

// Expected values come from pandas 3.1.2 and 2.3.3:
// customers.merge(orders, on="customer_id", how=how)
const expected: Record<JoinHow, { ids: number[]; names: (string | null)[]; orders: (number | null)[] }> = {
  inner: { ids: [1, 1, 3], names: ['Asha', 'Asha', 'Chen'], orders: [101, 102, 103] },
  left: { ids: [1, 1, 2, 3, 4], names: ['Asha', 'Asha', 'Ben', 'Chen', 'Dana'], orders: [101, 102, null, 103, null] },
  right: { ids: [1, 1, 3, 5], names: ['Asha', 'Asha', 'Chen', null], orders: [101, 102, 103, 104] },
  outer: { ids: [1, 1, 2, 3, 4, 5], names: ['Asha', 'Asha', 'Ben', 'Chen', 'Dana', null], orders: [101, 102, null, 103, null, 104] },
};

describe('merge', () => {
  it.each(Object.keys(expected) as JoinHow[])('%s join matches pandas', (how) => {
    const rows = merge(CUSTOMERS, ORDERS, 'customer_id', how);
    expect(rows.map((r) => r.row.customer_id)).toEqual(expected[how].ids);
    expect(rows.map((r) => r.row.name)).toEqual(expected[how].names);
    expect(rows.map((r) => r.row.order_id)).toEqual(expected[how].orders);
  });

  it('labels where each row came from, like indicator=True', () => {
    const rows = merge(CUSTOMERS, ORDERS, 'customer_id', 'outer');
    const counts = rows.reduce<Record<string, number>>((acc, r) => ({ ...acc, [r.origin]: (acc[r.origin] ?? 0) + 1 }), {});
    expect(counts).toEqual({ both: 3, left_only: 2, right_only: 1 });
  });

  it('multiplies rows when the key repeats on both sides', () => {
    const doubled = [...CUSTOMERS, CUSTOMERS[0]];
    expect(merge(doubled, ORDERS, 'customer_id', 'inner')).toHaveLength(5);
  });

  it('keeps the key once and puts left columns before right columns', () => {
    const [first] = merge(CUSTOMERS, ORDERS, 'customer_id', 'inner');
    expect(Object.keys(first.row)).toEqual(['customer_id', 'name', 'city', 'order_id', 'amount']);
  });
});
