'use client';

import { useState } from 'react';
import { learned, type Source, type Unknown } from '@/lib/brokenbikes';

const SOURCES: { v: Source; l: string }[] = [
  { v: 'button', l: 'somebody pressed “Report a problem”' },
  { v: 'quick', l: 'brought back within 2 minutes' },
  { v: 'workshop', l: 'the workshop found something (bikes that we sent)' },
  { v: 'random', l: 'the workshop, but for bikes drawn at random' },
];
const GO = { centre: 'bikes in the centre', edge: 'bikes at the edge of town', brakes: 'bikes with old brakes' };
const pct = (n: number) => `${(n * 100).toFixed(n < 0.0995 ? 1 : 0)}%`;

export function BrokenBikes() {
  const [source, setSource] = useState<Source>('button');
  const [unknown, setUnknown] = useState<Unknown>('fine');
  const [days, setDays] = useState<1 | 14>(1);
  const { rows, first, found } = learned(source, unknown, days);
  const most = Math.max(...rows.map((r) => Math.max(r.share, r.truth)));
  const radio = <T extends string | number>(name: string, title: string, options: { v: T; l: string }[], value: T, set: (v: T) => void, column = false) => (
    <fieldset className="m-0 mt-3 border-0 p-0 first:mt-0">
      <legend className="font-medium">{title}</legend>
      <div className={`mt-1 text-xs ${column ? 'space-y-1' : 'flex flex-wrap gap-x-4 gap-y-1'}`}>
        {options.map((o) => (
          <label key={o.l} className="flex items-start gap-1.5">
            <input type="radio" name={name} className="mt-0.5" checked={value === o.v} onChange={() => set(o.v)} />
            {o.l}
          </label>
        ))}
      </div>
    </fieldset>
  );

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      {radio('source', '“Broken” means:', SOURCES, source, setSource, true)}
      {radio('unknown', 'Bikes that nobody has tried or checked', [{ v: 'fine' as Unknown, l: 'count as fine' }, { v: 'leave' as Unknown, l: 'are left out' }], unknown, setUnknown)}
      {radio('days', 'We look at the labels after', [{ v: 1 as 1 | 14, l: '1 day' }, { v: 14 as 1 | 14, l: '14 days' }], days, setDays)}
      <div className="mt-4 space-y-3">
        {rows.map((r) => (
          <div key={r.id}>
            <p className="m-0">{r.name}</p>
            {[['learned', r.share, 'bg-fd-primary'], ['true', r.truth, 'bg-fd-muted-foreground/50']].map(([k, v, c]) => (
              <div key={k as string} className="mt-0.5 flex items-center gap-2 text-xs">
                <span className="w-12 text-fd-muted-foreground">{k}</span>
                <span className="h-2 flex-1 rounded bg-fd-muted">
                  <span className={`block h-2 rounded ${c}`} style={{ width: `${((v as number) / most) * 100}%` }} />
                </span>
                <span className="w-12 text-right tabular-nums">{pct(v as number)}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        <strong>{first.length > 1 ? 'The model cannot tell them apart.' : `The van goes to the ${GO[first[0]]} first.`}</strong> Of 100 bikes that it picks up there, {found} are broken.{' '}
        {found < 12 ? 'It could be 12.' : 'It does not get any better.'}
      </p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">
        All numbers are invented. Nobody notices old brakes on a flat road, and at the edge of town only 3 out of 10 bikes are tried out.
      </p>
    </figure>
  );
}
