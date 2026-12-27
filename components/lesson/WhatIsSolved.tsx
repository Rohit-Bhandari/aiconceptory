'use client';

import { useState } from 'react';
import { BOTS, MEANINGS, solved } from '@/lib/whatissolved';

export function WhatIsSolved() {
  const [m, setM] = useState(0);
  const a = solved(BOTS.A, m);
  const b = solved(BOTS.B, m);

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0 font-medium">Two bots, 1,000 requests each. Which one is better?</p>
      <fieldset className="m-0 mt-2 space-y-1 border-0 p-0 text-xs">
        <legend className="p-0 text-fd-muted-foreground">“Solved” means:</legend>
        {MEANINGS.map((x, i) => (
          <label key={x.label} className="flex items-start gap-2">
            <input type="radio" name="what-is-solved" checked={i === m} onChange={() => setM(i)} />
            {x.label}
          </label>
        ))}
      </fieldset>
      <ul className="m-0 mt-4 list-none space-y-2 p-0">
        {([['A', a, b], ['B', b, a]] as const).map(([name, n, other]) => (
          <li key={name}>
            <span className={`flex justify-between ${n > other ? 'font-semibold' : ''}`}>
              <span>Bot {name}</span>
              <span data-testid={name} className="tabular-nums">{(n / 10).toFixed(0)}%</span>
            </span>
            <span className="mt-0.5 block h-2 rounded bg-fd-muted">
              <span className={`block h-2 rounded ${n > other ? 'bg-green-700 dark:bg-green-400' : 'bg-fd-muted-foreground'}`} style={{ width: `${n / 10}%` }} />
            </span>
          </li>
        ))}
      </ul>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        {a > b
          ? `Bot A leads by ${((a - b) / 10).toFixed(0)} points.${m === 0 ? ' This is the number on most slides.' : ' But its lead is shrinking.'}`
          : `Now bot B leads by ${((b - a) / 10).toFixed(0)} points. It hands over more often, and leaves fewer people alone.`}
      </p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">Invented numbers.</p>
    </figure>
  );
}
