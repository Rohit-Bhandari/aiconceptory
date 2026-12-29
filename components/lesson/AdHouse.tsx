'use client';

import { useState } from 'react';
import { ADS, auction, FLOOR, type Model } from '@/lib/adhouse';

const STEPS = [0.5, 0.7, 0.8, 0.9, 1, 1.2, 1.5, 2];
const pct = (v: number) => `${(100 * v).toFixed(1)}%`;

export function AdHouse() {
  const [m, setM] = useState<Model>({ all: 1, bakery: 1, thinned: false, floor: false });
  const r = auction(m);
  const fair = auction({ all: 1, bakery: 1, thinned: false, floor: m.floor });
  const slider = (key: 'all' | 'bakery', label: string) => (
    <label className="block">
      <span className="font-medium">{label}: {m[key] === 1 ? 'right' : `times ${m[key]}`}</span>
      <input type="range" min={0} max={STEPS.length - 1} value={STEPS.indexOf(m[key])} onChange={(e) => setM({ ...m, [key]: STEPS[+e.target.value] })} aria-label={label} className="mt-1 block w-full" />
    </label>
  );
  const box = (key: 'thinned' | 'floor', label: string) => (
    <label className="flex items-start gap-1.5">
      <input type="checkbox" className="mt-1" checked={m[key]} onChange={(e) => setM({ ...m, [key]: e.target.checked })} />
      <span>{label}</span>
    </label>
  );
  const wrong = m.all !== 1 || m.bakery !== 1 || m.thinned;
  const [head, text] =
    r.winner < 0
      ? ['The place stays empty.', 'All three seem too weak for the minimum. In truth, all three would have been worth it.']
      : !wrong
        ? ['Everything is right.', 'Now break it.']
        : r.winner !== 0
          ? [`The wrong one wins: ${ADS[r.winner].name}.`, `The place really brings ${r.income.toFixed(1)} instead of ${fair.income.toFixed(1)}.`]
          : Math.abs(r.price - fair.price) < 1e-9
            ? ['The model is wrong, and nothing happens.', 'The same mistake for everybody cancels out: in the order, and in the price.']
            : r.price > fair.price
              ? ['The bakery wins, and pays too much.', 'It is underestimated, so it has to pay more per click to stay in front.']
              : ['The bakery wins, and pays too little.', 'It is overestimated. The newspaper loses.'];
  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <div className="grid gap-3 sm:grid-cols-2">
        {slider('all', 'Mistake with everybody')}
        {slider('bakery', 'Mistake only with the bakery')}
        {box('thinned', 'Learned with 1 in 20 non-clicks, and forgot to convert')}
        {box('floor', `Minimum: ${FLOOR} per 1,000 views`)}
      </div>
      <ul className="m-0 mt-4 list-none space-y-1.5 p-0">
        {r.rows.map((a, i) => (
          <li key={a.name} className={`rounded border px-2 py-1.5 ${i === r.winner ? 'border-fd-primary' : 'border-fd-border'}`}>
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-medium">{a.name}{i === r.winner ? ' wins' : ''}</span>
              <span className="shrink-0 tabular-nums">{a.score.toFixed(1)}</span>
            </div>
            <div className="text-xs text-fd-muted-foreground">offers {a.offer.toFixed(2)} per click, really clicked {pct(a.rate)}, model says {pct(a.says)}</div>
          </li>
        ))}
      </ul>
      <dl className="m-0 mt-3 grid grid-cols-2 gap-2">
        <div className="rounded border border-fd-border p-2">
          <dt className="text-xs text-fd-muted-foreground">winner pays per click</dt>
          <dd className="m-0 font-medium tabular-nums">{r.winner < 0 ? 'nobody' : r.price.toFixed(2)}</dd>
        </div>
        <div className="rounded border border-fd-border p-2">
          <dt className="text-xs text-fd-muted-foreground">real income, 1,000 views</dt>
          <dd className="m-0 font-medium tabular-nums">{r.income.toFixed(1)}</dd>
        </div>
      </dl>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        <strong>{head}</strong> {text}
      </p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">Invented numbers. On the right: offer × chance of a click, per 1,000 views. The winner pays just enough per click to stay in front.</p>
    </figure>
  );
}
