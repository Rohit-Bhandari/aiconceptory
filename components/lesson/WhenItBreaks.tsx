'use client';

import { useState } from 'react';
import { RESULTS, TROUBLES, type Outcome, type Trouble } from '@/lib/whenitbreaks';

const button = 'rounded border border-fd-border px-2 py-0.5 text-xs hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';
const COLOR: Record<Outcome, string> = { answers: '#15803d', stops: '#2563eb', crashes: '#d97706', 'goes on': '#dc2626' };
const LABEL: Record<Outcome, string> = { answers: 'answers', stops: 'stops', crashes: 'error in your code', 'goes on': 'still running' };

export function WhenItBreaks() {
  const [id, setId] = useState<Trouble>('normal');
  const trouble = TROUBLES.find((t) => t.id === id)!;
  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0 font-medium">What goes wrong?</p>
      <div className="mt-2 flex flex-wrap gap-1" role="group" aria-label="Trouble">
        {TROUBLES.map((t) => (
          <button key={t.id} type="button" className={button} aria-pressed={t.id === id} onClick={() => setId(t.id)}>
            {t.name}
          </button>
        ))}
      </div>
      <p className="m-0 mt-3" role="status">
        {trouble.what}
      </p>
      <ul className="m-0 mt-3 list-none space-y-1.5 p-0" aria-label="Results">
        {RESULTS[id].map((row) => (
          <li key={row.name} className="m-0 rounded border border-fd-border px-2 py-1" style={{ borderLeft: `4px solid ${COLOR[row.outcome]}` }}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-3">
              <strong>{row.name}</strong>
              <span className="tabular-nums">
                {LABEL[row.outcome]}, {row.requests} {row.requests === 1 ? 'request' : 'requests'}
              </span>
            </div>
            {row.note && <p className="m-0 text-xs text-fd-muted-foreground">{row.note}</p>}
          </li>
        ))}
      </ul>
      <p className="m-0 mt-3 text-xs text-fd-muted-foreground">Measured in December 2026 with the default settings. Nearly all of this can be changed, and new versions may behave differently.</p>
    </figure>
  );
}
