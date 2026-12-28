'use client';

import { useState } from 'react';
import { INCOME, napkin, type Model } from '@/lib/napkinmath';

const PEOPLE = [{ v: 10_000, l: '10,000' }, { v: 1_000_000, l: '1 million' }, { v: 30_000_000, l: '30 million' }];
const PEAKS = [{ v: 3, l: '3 times as many (spread over the day)' }, { v: 10, l: '10 times (everybody cooks at 6)' }];
const LENGTHS = [{ v: 100, l: 'a list, 100 tokens' }, { v: 400, l: 'a recipe, 400' }, { v: 2000, l: 'thinks first, 2,000' }];
const DAYS = [{ v: 30, l: '30 days' }, { v: 365, l: 'a year' }];
const MODELS: { v: Model; l: string }[] = [{ v: 'small', l: 'bought, small' }, { v: 'middle', l: 'bought, middle' }, { v: 'own', l: 'own cards' }];
const short = (n: number) => (n >= 1e6 ? `${+(n / 1e6).toPrecision(2)} million` : n >= 100 ? Math.round(+n.toPrecision(2)).toLocaleString('en-GB') : `${+n.toPrecision(2)}`);

export function NapkinMath() {
  const [people, setPeople] = useState(1_000_000);
  const [peak, setPeak] = useState(10);
  const [written, setWritten] = useState(400);
  const [days, setDays] = useState(30);
  const [model, setModel] = useState<Model>('middle');
  const r = napkin({ people, peak, written, days, model });
  const row = <T extends string | number>(name: string, title: string, options: { v: T; l: string }[], value: T, set: (v: T) => void) => (
    <fieldset className="m-0 mt-3 border-0 p-0 first:mt-0">
      <legend className="font-medium">{title}</legend>
      <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs">
        {options.map((o) => (
          <label key={o.l} className="flex items-start gap-1.5">
            <input type="radio" name={name} className="mt-0.5" checked={value === o.v} onChange={() => set(o.v)} />
            {o.l}
          </label>
        ))}
      </div>
    </fieldset>
  );
  const tooDear = r.perPerson > INCOME;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      {row('people', 'People per day', PEOPLE, people, setPeople)}
      {row('peak', 'In the busiest minute', PEAKS, peak, setPeak)}
      {row('written', 'Length of the answer', LENGTHS, written, setWritten)}
      {row('model', 'Model', MODELS, model, setModel)}
      {row('days', 'Keep the photos for', DAYS, days, setDays)}
      <dl className="m-0 mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          ['photos a second', `${short(r.usual)} → ${short(r.rush)}`],
          ['storage', r.terabytes >= 1000 ? `${short(r.terabytes / 1000)} PB` : `${short(r.terabytes)} TB`],
          ['dollars a month', short(r.month)],
          ['per person', r.perPerson < 0.01 ? 'under 1 cent' : `${(r.perPerson * 100).toFixed(r.perPerson < 0.1 ? 1 : 0)} cents`],
        ].map(([k, v]) => (
          <div key={k} className="rounded border border-fd-border p-2">
            <dt className="text-xs text-fd-muted-foreground">{k}</dt>
            <dd className="m-0 font-medium tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        <strong>So:</strong>{' '}
        {r.rush < 10 ? 'one ordinary server is enough.' : r.rush < 1000 ? 'several servers, and a queue for the rush.' : 'many servers in several places.'}{' '}
        {model === 'own' && `${r.cards} card${r.cards === 1 ? '' : 's'} for the busiest minute. `}
        {tooDear ? 'The model costs more than a person brings in. Something has to change.' : 'The model pays for itself.'}
      </p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">
        Assumed: 1.5 photos per person and day, 300 KB each, 1,200 tokens read, 30 cents of income per person and month. Prices of Claude Haiku 5.5 and Sonnet 5.6 in December 2026. A card writes 2,000 tokens a second, is filled to 70%, and costs 2.50 dollars an hour, day and night.
      </p>
    </figure>
  );
}
