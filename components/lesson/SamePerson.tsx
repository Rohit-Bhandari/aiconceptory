'use client';

import { useState } from 'react';
import { LINES, resolve } from '@/lib/sameperson';

export function SamePerson() {
  const [line, setLine] = useState(9);
  const [rare, setRare] = useState(false);
  const [years, setYears] = useState(false);
  const [truth, setTruth] = useState(false);
  const r = resolve(line, rare, years);
  const verdict =
    r.wrong + r.missed === 1
      ? ['One mistake is left.', 'Yusra Qandil has become two people. Nine quiet years can be a son who takes over, or a person who comes back.']
      : r.wrong >= 6
        ? ['Strangers have become one person.', 'One of them now has the work of the other.']
        : r.wrong
          ? ['Nearly.', 'Somewhere, two people still share one page.']
          : ['Nobody is mixed up.', 'But some people are cut into pieces, and each piece looks like a beginner.'];
  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <label className="block font-medium" htmlFor="same-line">Same person from {line} points on</label>
      <input id="same-line" type="range" min={0} max={14} value={line} onChange={(e) => setLine(Number(e.target.value))} className="mt-1.5 w-full" />
      <div className="mt-2 grid gap-1.5">
        {([
          ['Rare names count for more', rare, setRare],
          ['Look at the years: a gap of more than 7 speaks against it', years, setYears],
          ['Show me who it really was', truth, setTruth],
        ] as const).map(([label, on, set]) => (
          <label key={label} className="flex items-start gap-1.5">
            <input type="checkbox" className="mt-1" checked={on} onChange={(e) => set(e.target.checked)} />
            <span>{label}</span>
          </label>
        ))}
      </div>
      <ul className="m-0 mt-4 list-none space-y-2 p-0">
        {r.groups.map((g) => (
          <li key={g[0]} className="rounded border border-fd-border p-2">
            {g.map((i) => {
              const x = LINES[i];
              return (
                <p key={i} className="m-0">
                  <span className="font-medium">{x.first} {x.last}</span>, {x.job}, {x.city}{x.mail && `, ${x.mail}`}, {x.from === x.to ? x.from : `${x.from}-${x.to}`}
                  {truth && <span className="ml-1.5 rounded bg-fd-primary px-1.5 text-xs text-fd-primary-foreground">person {x.person}</span>}
                </p>
              );
            })}
          </li>
        ))}
      </ul>
      <dl className="m-0 mt-3 grid grid-cols-3 gap-2">
        {[['pages', r.groups.length], ['pairs joined wrongly', r.wrong], ['pairs missed', r.missed]].map(([a, b]) => (
          <div key={a} className="rounded border border-fd-border p-2">
            <dt className="text-xs text-fd-muted-foreground">{a}</dt>
            <dd className="m-0 font-medium tabular-nums">{b}</dd>
          </div>
        ))}
      </dl>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        <strong>{verdict[0]}</strong> {verdict[1]}
      </p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">Invented people. Points: same first name 3, same job 3, same city 2, same mail 6, same surname 4 (with the first box: Silva 1, Berg 3, Qandil 8). Differences cost points.</p>
    </figure>
  );
}
