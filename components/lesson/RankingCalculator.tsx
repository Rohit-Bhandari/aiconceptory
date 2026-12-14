'use client';

import { useId, useState } from 'react';
import { averagePrecision, dcg, discount, ndcg, precisionAtK, recallAtK, reciprocalRank } from '@/lib/ranking';

interface Item {
  name: string;
  rel: number;
}

const START: Item[] = [
  { name: 'A', rel: 3 },
  { name: 'B', rel: 2 },
  { name: 'C', rel: 0 },
  { name: 'D', rel: 1 },
  { name: 'E', rel: 0 },
  { name: 'F', rel: 3 },
  { name: 'G', rel: 0 },
  { name: 'H', rel: 1 },
];
const GRADE = ['not relevant', 'somewhat', 'relevant', 'perfect'];

const btn =
  'rounded-md border border-fd-foreground/25 px-3 py-1.5 text-sm hover:bg-fd-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring';
const small =
  'rounded border border-fd-foreground/25 px-1.5 text-xs leading-5 hover:bg-fd-accent disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-fd-ring';

export function RankingCalculator() {
  const id = useId();
  const [items, setItems] = useState<Item[]>(START);
  const [k, setK] = useState(5);
  const rels = items.map((i) => i.rel);

  const move = (i: number, by: number) =>
    setItems((prev) => {
      const next = prev.slice();
      [next[i], next[i + by]] = [next[i + by], next[i]];
      return next;
    });
  const setRel = (i: number, rel: number) => setItems((prev) => prev.map((it, j) => (j === i ? { ...it, rel } : it)));

  const ideal = [...rels].sort((a, b) => b - a);
  const n = ndcg(rels, k);
  const presets: { label: string; make: () => Item[] }[] = [
    { label: 'Start again', make: () => START },
    { label: 'Ideal order', make: () => [...items].sort((a, b) => b.rel - a.rel) },
    {
      label: 'Best item last',
      make: () => {
        const s = [...items].sort((a, b) => b.rel - a.rel);
        return [...s.slice(1), s[0]];
      },
    },
    { label: 'Reverse', make: () => [...items].reverse() },
  ];

  let note: string;
  if (!rels.some((r) => r > 0)) note = 'No item is relevant, so every metric is 0: there is nothing to rank well.';
  else if (Math.abs(n - 1) < 1e-9) note = `This order is ideal for the top ${k}: NDCG@${k} is 1. Swapping two items with the same grade changes nothing.`;
  else if (reciprocalRank(rels) < 1)
    note = `The first relevant item is at position ${Math.round(1 / reciprocalRank(rels))}, so the reciprocal rank is ${reciprocalRank(rels).toFixed(2)}. A user who reads from the top meets ${Math.round(1 / reciprocalRank(rels)) - 1} useless result(s) first.`;
  else
    note = `Moving a highly relevant item up raises NDCG a lot near the top and only a little further down, because each position's discount shrinks: position 1 counts ${discount(1).toFixed(2)}, position 5 counts ${discount(5).toFixed(2)}.`;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">
        Eight results for one search, in the order the system shows them, each with a relevance grade from 0 to 3. Reorder them, change
        the grades or the cut-off k, and watch the ranking metrics.
      </p>

      <div className="mt-3 grid gap-4 sm:grid-cols-[minmax(0,24rem)_1fr]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[18rem] text-left text-xs tabular-nums">
            <thead>
              <tr className="text-fd-muted-foreground">
                <th className="py-1 pr-2 font-normal">Pos.</th>
                <th className="py-1 pr-2 font-normal">Item</th>
                <th className="py-1 pr-2 font-normal">Grade</th>
                <th className="hidden py-1 pr-2 font-normal sm:table-cell">Discount</th>
                <th className="py-1 pr-2 font-normal">Gain × discount</th>
                <th className="py-1 pr-2 font-normal">
                  <span className="sr-only">Move</span>
                </th>
              </tr>
            </thead>
            <tbody data-testid="rows">
              {items.map((it, i) => (
                <tr key={it.name} className={`border-t border-fd-border ${i < k ? '' : 'text-fd-muted-foreground opacity-60'}`}>
                  <td className="py-1 pr-2 font-mono">{i + 1}</td>
                  <td className="py-1 pr-2 font-mono">{it.name}</td>
                  <td className="py-1 pr-2">
                    <select
                      aria-label={`Grade of item ${it.name}`}
                      value={it.rel}
                      onChange={(e) => setRel(i, Number(e.currentTarget.value))}
                      className="rounded border border-fd-border bg-fd-card px-1 py-0.5"
                    >
                      {GRADE.map((g, v) => (
                        <option key={g} value={v}>
                          {v} · {g}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="hidden py-1 pr-2 font-mono sm:table-cell">{discount(i + 1).toFixed(3)}</td>
                  <td className="py-1 font-mono">{i < k ? (it.rel * discount(i + 1)).toFixed(3) : '—'}</td>
                  <td className="whitespace-nowrap py-1">
                    <button type="button" className={small} disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Move item ${it.name} up`}>
                      ▲
                    </button>{' '}
                    <button type="button" className={small} disabled={i === items.length - 1} onClick={() => move(i, 1)} aria-label={`Move item ${it.name} down`}>
                      ▼
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <label htmlFor={`${id}-k`} className="mt-3 flex items-center gap-2 text-sm">
            <span>Cut-off k</span>
            <input id={`${id}-k`} type="range" min={1} max={8} value={k} onChange={(e) => setK(Number(e.currentTarget.value))} className="min-w-0 flex-1 accent-fd-primary" />
            <span className="w-4 font-mono tabular-nums">{k}</span>
          </label>
        </div>

        <div className="min-w-0">
          <dl className="m-0 grid grid-cols-2 gap-2 font-mono text-sm tabular-nums">
            {[
              [`DCG@${k}`, 'dcg', dcg(rels, k)],
              [`Ideal DCG@${k}`, 'idcg', dcg(ideal, k)],
              [`NDCG@${k}`, 'ndcg', n],
              [`Precision@${k}`, 'p', precisionAtK(rels, k)],
              [`Recall@${k}`, 'r', recallAtK(rels, k)],
              ['Reciprocal rank', 'rr', reciprocalRank(rels)],
              ['Average precision', 'ap', averagePrecision(rels)],
            ].map(([label, key, v]) => (
              <div key={key as string}>
                <dt className="font-sans text-xs text-fd-muted-foreground">{label}</dt>
                <dd className="m-0" data-testid={key as string}>
                  {(v as number).toFixed(3)}
                </dd>
              </div>
            ))}
          </dl>
          <p className="m-0 mt-2 text-xs text-fd-muted-foreground">
            NDCG uses the grades (gain = grade). Precision, recall, reciprocal rank and average precision only ask whether the grade is
            above 0.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {presets.map((p) => (
              <button key={p.label} type="button" className={btn} onClick={() => setItems(p.make())}>
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </div>
      <figcaption role="status" aria-live="polite" className="mt-3 text-sm">
        {note}
      </figcaption>
    </figure>
  );
}
