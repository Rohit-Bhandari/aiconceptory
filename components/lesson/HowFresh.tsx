'use client';

import { useState } from 'react';
import { fresh, FEATURES, type Age, type Choice } from '@/lib/howfresh';

const AGES: { v: Age; l: string }[] = [{ v: 'night', l: 'last night' }, { v: 'minutes', l: '5 minutes' }, { v: 'live', l: 'now' }];
const all = (a: Age) => Object.fromEntries(FEATURES.map((f) => [f.id, a])) as Choice;

export function HowFresh() {
  const [choice, setChoice] = useState<Choice>(all('live'));
  const r = fresh(choice);
  const ok = r.off <= 4.5 + 1e-9;
  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setChoice(all('live'))} className="rounded border border-fd-border px-2 py-1 text-xs hover:bg-fd-accent">Everything now</button>
        <button type="button" onClick={() => setChoice(all('night'))} className="rounded border border-fd-border px-2 py-1 text-xs hover:bg-fd-accent">Everything at night</button>
      </div>
      <div className="mt-4 grid gap-3 sm:gap-2">
        {FEATURES.map((f) => (
          <fieldset key={f.id} className="m-0 border-0 p-0 sm:flex sm:items-center sm:justify-between">
            <legend className="p-0 sm:float-left">{f.name}</legend>
            <div className="flex gap-4 text-xs">
              {AGES.map((a) => (
                <label key={a.v} className="flex items-center gap-1.5">
                  <input type="radio" name={f.id} aria-label={`${f.name}: ${a.l}`} checked={choice[f.id] === a.v} onChange={() => setChoice({ ...choice, [f.id]: a.v })} />
                  {a.l}
                </label>
              ))}
            </div>
          </fieldset>
        ))}
      </div>
      <dl className="m-0 mt-4 grid grid-cols-2 gap-2">
        {[
          ['the forecast is off by', `${r.off.toFixed(1)} minutes`],
          ['looking after it', `${r.days.toFixed(1)} days a month`],
        ].map(([k, v]) => (
          <div key={k} className="rounded border border-fd-border p-2">
            <dt className="text-xs text-fd-muted-foreground">{k}</dt>
            <dd className="m-0 font-medium tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        <strong>{ok ? 'Accurate enough.' : 'Not accurate enough.'}</strong>{' '}
        {!ok ? 'The airport wants at most 4.5 minutes.' : r.days <= 6.4 + 1e-9 ? 'And it does not get any cheaper.' : 'But some of this freshness brings nothing. It can be done in 6.4 days.'}
      </p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">All numbers are invented. About 3 minutes are chance. Assumed per number and month: 0.2 days of work for a nightly one, 1 for every five minutes, 4 for a live one.</p>
    </figure>
  );
}
