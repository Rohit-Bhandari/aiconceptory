'use client';

import { useId, useState } from 'react';
import { FRAUDS, HONEST, VOTERS, vote } from '@/lib/panel';

const button = 'rounded border border-fd-border px-2 py-0.5 text-xs hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';

export function VotingPanel() {
  const id = useId();
  const [needed, setNeeded] = useState(1);
  const [alike, setAlike] = useState(false);
  const v = vote(needed, alike);
  const caught = Math.round(v.caught);
  const accused = Math.round(v.accused);
  const bars = [
    { name: 'Frauds that are caught', value: caught, of: FRAUDS },
    { name: 'Honest sellers wrongly accused', value: accused, of: HONEST },
  ];

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0 font-medium">Five checkers look at 1,000 offers. 50 of them are frauds.</p>
      <div className="mt-2 flex flex-wrap gap-1" role="group" aria-label="Checkers">
        <button type="button" className={button} aria-pressed={!alike} onClick={() => setAlike(false)}>
          Different mistakes
        </button>
        <button type="button" className={button} aria-pressed={alike} onClick={() => setAlike(true)}>
          Same mistakes
        </button>
      </div>
      <label htmlFor={`${id}-needed`} className="mt-4 flex justify-between gap-2">
        <span>Votes needed to stop an offer</span>
        <strong>
          {needed} of {VOTERS}
        </strong>
      </label>
      <input id={`${id}-needed`} type="range" min={1} max={VOTERS} value={needed} onChange={(e) => setNeeded(Number(e.target.value))} className="mt-1 w-full" />
      <div className="mt-3 space-y-3">
        {bars.map((b, i) => (
          <div key={b.name}>
            <div className="flex justify-between gap-2">
              <span>{b.name}</span>
              <span className="tabular-nums">
                {b.value} of {b.of}
              </span>
            </div>
            <div className="mt-1 h-2.5 rounded bg-fd-muted" aria-hidden>
              <div className={`h-full rounded ${i ? 'bg-fd-foreground/40' : 'bg-fd-foreground'}`} style={{ width: `${(100 * b.value) / b.of}%` }} />
            </div>
          </div>
        ))}
      </div>
      <div role="status" data-testid="voting-panel" className="mt-4 rounded bg-fd-muted p-3">
        <p className="m-0">
          Caught: <strong>{caught}</strong> of {FRAUDS}. Wrongly accused: <strong>{accused}</strong> honest sellers.
        </p>
        <p className="m-0 mt-1 text-fd-muted-foreground">One checker alone: 35 caught, 95 wrongly accused.</p>
      </div>
    </figure>
  );
}
