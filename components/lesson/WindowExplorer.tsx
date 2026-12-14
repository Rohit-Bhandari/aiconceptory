'use client';

import { useId, useState } from 'react';
import { applyWindow, windowSql, type WindowFn } from '@/lib/window';

const FNS: { fn: WindowFn; label: string }[] = [
  { fn: 'row_number', label: 'ROW_NUMBER' },
  { fn: 'rank', label: 'RANK' },
  { fn: 'dense_rank', label: 'DENSE_RANK' },
  { fn: 'lag', label: 'LAG' },
  { fn: 'running_sum', label: 'running SUM' },
];

const EXPLAIN: Record<WindowFn, string> = {
  row_number:
    'ROW_NUMBER numbers the rows 1, 2, 3 in window order with no ties, so equal amounts still get different numbers. The order_id tie-breaker makes the numbering repeatable.',
  rank: 'RANK gives equal amounts the same number, then skips: two orders tied for 1st are both 1, and the next one is 3.',
  dense_rank: 'DENSE_RANK also gives ties the same number but does not skip: tied 1st, 1st, then 2nd.',
  lag: 'LAG(amount) reads the amount from the previous row in the window. The first row has no previous row, so it gets NULL.',
  running_sum:
    'SUM(amount) with ORDER BY becomes a running total: each row adds its amount to everything before it in the window.',
};

export function WindowExplorer() {
  const id = useId();
  const [fn, setFn] = useState<WindowFn>('rank');
  const [partition, setPartition] = useState(true);
  const rows = applyWindow(fn, partition);
  const label = FNS.find((f) => f.fn === fn)!.label;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <fieldset className="m-0 border-0 p-0">
        <legend className="text-sm font-medium">Window function</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {FNS.map((f) => (
            <label
              key={f.fn}
              className="cursor-pointer rounded-md border border-fd-border px-3 py-1.5 font-mono text-sm has-[:checked]:border-fd-foreground has-[:checked]:bg-fd-accent has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-fd-ring"
            >
              <input
                type="radio"
                name={`${id}-fn`}
                value={f.fn}
                checked={fn === f.fn}
                onChange={() => setFn(f.fn)}
                className="sr-only"
              />
              {f.label}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="mt-3 flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={partition}
          onChange={(e) => setPartition(e.currentTarget.checked)}
          className="size-4 accent-fd-primary"
        />
        <span>
          <span className="font-mono">PARTITION BY customer</span> (restart the window for each customer)
        </span>
      </label>

      <pre className="mt-4 overflow-x-auto rounded-md border border-fd-border bg-fd-background p-3 text-xs sm:text-sm">
        <code>{windowSql(fn, partition)}</code>
      </pre>

      <div className="mt-3 overflow-x-auto">
        <table className="border-collapse text-xs sm:text-sm" aria-label="orders with the window function result">
          <thead>
            <tr>
              {['order_id', 'customer', 'order_date', 'amount', label].map((h) => (
                <th
                  key={h}
                  scope="col"
                  className={`border border-fd-foreground/25 px-2 py-1 text-left font-mono font-medium ${h === 'order_id' ? 'hidden sm:table-cell' : ''}`}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => {
              const newGroup = partition && i > 0 && rows[i - 1].customer !== r.customer;
              return (
                <tr key={r.order_id} className={newGroup ? 'border-t-2 border-fd-foreground' : undefined}>
                  <td className="hidden border border-fd-foreground/25 px-2 py-1 font-mono tabular-nums sm:table-cell">{r.order_id}</td>
                  <td className="border border-fd-foreground/25 px-2 py-1 font-mono">{r.customer}</td>
                  <td className="border border-fd-foreground/25 px-2 py-1 font-mono tabular-nums">{r.order_date}</td>
                  <td className="border border-fd-foreground/25 px-2 py-1 font-mono tabular-nums">{r.amount}</td>
                  <td className="border border-fd-foreground/25 bg-fd-accent px-2 py-1 font-mono font-semibold tabular-nums">
                    {r.result === null ? <span className="font-normal text-fd-muted-foreground">NULL</span> : r.result}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <figcaption role="status" aria-live="polite" className="mt-3 text-sm">
        {EXPLAIN[fn]}{' '}
        {partition
          ? 'With PARTITION BY, the numbering and totals start again for each customer; the thick lines mark where a new customer begins.'
          : 'Without PARTITION BY, all seven orders form one window.'}{' '}
        Unlike GROUP BY, every row stays in the result.
      </figcaption>
    </figure>
  );
}
