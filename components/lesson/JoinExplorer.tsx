'use client';

import { useId, useState } from 'react';
import { CUSTOMERS, ORDERS, merge, type Cell, type JoinHow, type Origin, type Row } from '@/lib/join';

const HOWS: JoinHow[] = ['inner', 'left', 'right', 'outer'];

const MEANING: Record<JoinHow, string> = {
  inner: 'only customers who have orders, and only orders whose customer exists',
  left: 'every customer, with their orders where there are any',
  right: 'every order, with its customer where one exists',
  outer: 'everything from both tables, matched where possible',
};

const SQL_JOIN: Record<JoinHow, string> = {
  inner: 'INNER JOIN',
  left: 'LEFT JOIN',
  right: 'RIGHT JOIN',
  outer: 'FULL OUTER JOIN',
};

// SQL has no indicator column, so the SQL version uses plain words; pandas shows its own labels.
const SQL_LABEL: Record<Origin, string> = {
  both: 'both',
  left_only: 'customers only',
  right_only: 'orders only',
};

function Table({
  caption,
  rows,
  missing,
  highlight,
  floatCols = new Set(),
}: {
  caption: string;
  rows: Row[];
  missing: string;
  highlight?: (i: number) => boolean;
  floatCols?: Set<string>;
}) {
  const cols = Object.keys(rows[0] ?? {});
  const show = (v: Cell, c: string) =>
    v === null ? (
      <span className="text-fd-muted-foreground">{missing}</span>
    ) : typeof v === 'number' && floatCols.has(c) && Number.isInteger(v) ? (
      `${v}.0`
    ) : (
      String(v)
    );
  return (
    <table aria-label={caption} className="border-collapse text-xs sm:text-sm">
      <caption className="mb-1 text-left text-xs font-medium text-fd-muted-foreground">{caption}</caption>
      <thead>
        <tr>
          {cols.map((c) => (
            <th key={c} scope="col" className="border border-fd-foreground/25 px-2 py-1 text-left font-mono font-medium">
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i} className={highlight?.(i) ? 'bg-fd-accent' : undefined}>
            {cols.map((c) => (
              <td key={c} className="border border-fd-foreground/25 px-2 py-1 font-mono tabular-nums">
                {show(r[c], c)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function JoinExplorer({ language = 'pandas' }: { language?: 'pandas' | 'sql' }) {
  const id = useId();
  const [how, setHow] = useState<JoinHow>('left');
  const [duplicate, setDuplicate] = useState(false);
  const missing = language === 'sql' ? 'NULL' : 'NaN';

  const customers = duplicate ? [...CUSTOMERS, CUSTOMERS[0]] : CUSTOMERS;
  const joined = merge(customers, ORDERS, 'customer_id', how);
  const rows = joined.map((j) =>
    language === 'sql' ? { ...j.row, matched: SQL_LABEL[j.origin] } : { ...j.row, _merge: j.origin },
  );
  // pandas turns an integer column into floats once it holds a missing value (101 becomes 101.0).
  const floatCols = new Set(
    language === 'sql'
      ? []
      : Object.keys(joined[0]?.row ?? {}).filter(
          (c) => joined.some((j) => j.row[c] === null) && joined.some((j) => typeof j.row[c] === 'number'),
        ),
  );
  const counts = { both: 0, left_only: 0, right_only: 0 };
  for (const j of joined) counts[j.origin] += 1;

  const code =
    language === 'sql'
      ? `SELECT * FROM customers c ${SQL_JOIN[how]} orders o ON c.customer_id = o.customer_id;`
      : `customers.merge(orders, on="customer_id", how="${how}")`;

  const parts = [`${counts.both} matched`];
  if (counts.left_only) parts.push(`${counts.left_only} ${counts.left_only === 1 ? 'customer' : 'customers'} with no orders`);
  if (counts.right_only) parts.push(`${counts.right_only} ${counts.right_only === 1 ? 'order' : 'orders'} with no known customer`);

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <fieldset className="m-0 border-0 p-0">
        <legend className="text-sm font-medium">Join type</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {HOWS.map((h) => (
            <label
              key={h}
              className="cursor-pointer rounded-md border border-fd-border px-3 py-1.5 font-mono text-sm has-[:checked]:border-fd-foreground has-[:checked]:bg-fd-accent has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-fd-ring"
            >
              <input
                type="radio"
                name={`${id}-how`}
                value={h}
                checked={how === h}
                onChange={() => setHow(h)}
                className="sr-only"
              />
              {h}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="mt-3 flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={duplicate}
          onChange={(e) => setDuplicate(e.currentTarget.checked)}
          className="size-4 accent-fd-primary"
        />
        Customer 1 (Asha) appears twice in customers
      </label>

      <div className="mt-4 flex flex-wrap gap-4 overflow-x-auto">
        <Table caption="customers" rows={customers} missing={missing} highlight={(i) => duplicate && i === customers.length - 1} />
        <Table caption="orders" rows={ORDERS} missing={missing} />
      </div>

      <pre className="mt-4 overflow-x-auto rounded-md border border-fd-border bg-fd-background p-3 text-xs sm:text-sm">
        <code>{code}</code>
      </pre>

      <div className="mt-3 overflow-x-auto">
        <Table caption={`result of the ${how} join`} rows={rows} missing={missing} floatCols={floatCols} />
      </div>

      <figcaption role="status" aria-live="polite" className="mt-3 text-sm">
        <strong>
          {rows.length} rows: {parts.join(', ')}.
        </strong>{' '}
        {how === 'inner' || how === 'outer' ? 'An' : 'A'} {how} join keeps {MEANING[how]}.
        {counts.left_only || counts.right_only
          ? ` Columns from the other table are ${missing} where there was no match.`
          : ''}
        {duplicate ? (
          <>
            {' '}
            Asha now has two customer rows, so each of her orders matches twice and her rows double.
            {language === 'sql'
              ? ' Check that a key is unique before joining on it.'
              : ' Passing validate="one_to_many" makes pandas raise a MergeError instead.'}
          </>
        ) : null}
      </figcaption>
    </figure>
  );
}
