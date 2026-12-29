'use client';

import { useState } from 'react';
import { CAN_CHECK, shift, type Belief } from '@/lib/twolines';

const LOOK = [0.0003, 0.001, 0.003, 0.01, 0.03, 0.1];
const STOP = [0.05, 0.2, 0.5, 0.7, 0.9, 1];
const BELIEF: { v: Belief; l: string }[] = [
  { v: 'training', l: 'half of all things are batteries (as in training)' },
  { v: 'year', l: '1 in 2,000 (average of the year)' },
  { v: 'month', l: 'as many as there really are this month' },
];
const pct = (p: number) => (p >= 1 ? 'never' : `${+(p * 100).toFixed(2)}%`);
const n = (x: number) => Math.round(x).toLocaleString('en-GB');

export function TwoLines() {
  const [look, setLook] = useState(1);
  const [stop, setStop] = useState(3);
  const [january, setJanuary] = useState(false);
  const [belief, setBelief] = useState<Belief>('training');
  const r = shift(LOOK[look], STOP[stop], january, belief);
  const best = Math.min(...LOOK.flatMap((l) => STOP.filter((s) => s > l).map((s) => shift(l, s, january, belief).cost)));
  const slider = (label: string, list: number[], value: number, on: (v: number) => void) => (
    <label className="mt-3 block">
      <span className="font-medium">{label}: {pct(list[value])}</span>
      <input type="range" min={0} max={list.length - 1} value={value} onChange={(e) => on(+e.target.value)} aria-label={label} className="mt-1 block w-full" />
    </label>
  );
  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <fieldset className="m-0 border-0 p-0">
        <legend className="font-medium">The model assumes that</legend>
        <div className="mt-1 grid gap-1 text-xs">
          {BELIEF.map((b) => (
            <label key={b.v} className="flex items-start gap-1.5">
              <input type="radio" name="belief" className="mt-0.5" checked={belief === b.v} onChange={() => setBelief(b.v)} />
              {b.l}
            </label>
          ))}
        </div>
      </fieldset>
      {slider('A person looks from', LOOK, look, setLook)}
      {slider('The belt stops from', STOP, stop, setStop)}
      <label className="mt-3 flex items-center gap-1.5 text-xs">
        <input type="checkbox" checked={january} onChange={(e) => setJanuary(e.target.checked)} />
        January: five times as many batteries
      </label>
      <dl className="m-0 mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          ['pictures to check', n(r.checks)],
          ['belt stops', n(r.stops)],
          ['batteries missed', r.missed.toFixed(1)],
          ['euros an hour', n(r.cost)],
        ].map(([k, v]) => (
          <div key={k} className="rounded border border-fd-border p-2">
            <dt className="text-xs text-fd-muted-foreground">{k}</dt>
            <dd className="m-0 font-medium tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        <strong>
          {r.seen < 1 ? `Too much for one person: ${n(100 * (1 - r.seen))}% of the pictures are never looked at.` : r.cost <= best * 1.005 ? 'It does not get any cheaper with these scores.' : 'It can be cheaper.'}
        </strong>
        {r.cost > best * 1.005 && ` The best two lines would cost ${n(best)} euros.`}
      </p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">
        Invented numbers: 36,000 objects an hour. A missed battery costs 500 euros on average, a stop 60, a look 0.50. The person manages {CAN_CHECK} pictures an hour and recognises 95% of the batteries.
      </p>
    </figure>
  );
}
