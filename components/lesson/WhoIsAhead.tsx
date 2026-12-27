'use client';

import { useState } from 'react';
import { ENTRIES, compare } from '@/lib/whoisahead';

const select = 'mt-1 w-full rounded border border-fd-border bg-fd-background px-1 py-0.5 text-xs';
const LEFT = 50; // the picture shows 50% to 80%
const SPAN = 30;
const pos = (v: number) => `${((v - LEFT) / SPAN) * 100}%`;

export function WhoIsAhead() {
  const [a, setA] = useState(1);
  const [b, setB] = useState(3);
  const [first, second] = [ENTRIES[a], ENTRIES[b]];
  const r = compare(first, second);
  const times = r.costs >= 1 ? r.costs : 1 / r.costs;
  const dearer = r.costs >= 1 ? first : second;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0 font-medium">Who is ahead?</p>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {[
          { label: 'First', value: a, set: setA },
          { label: 'Second', value: b, set: setB },
        ].map((s) => (
          <label key={s.label} className="block min-w-0 text-xs">
            {s.label}
            <select value={s.value} onChange={(e) => s.set(Number(e.target.value))} className={select}>
              {ENTRIES.map((e, i) => (
                <option key={e.model} value={i}>
                  {e.model} ({e.agent})
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <div className="mt-4 space-y-3">
        {[first, second].map((e, i) => (
          <div key={i}>
            <p className="m-0 text-xs">
              {e.model}: {e.solved.toFixed(1)}% ± {e.pm.toFixed(1)}
            </p>
            <div className="relative mt-1 h-3 rounded bg-fd-muted">
              <div className="absolute top-1 h-1 rounded" style={{ left: pos(e.solved - e.pm), width: `${((2 * e.pm) / SPAN) * 100}%`, background: i ? '#1d4ed8' : '#ea580c' }} />
              <div className="absolute top-0 h-3 w-0.5" style={{ left: pos(e.solved), background: i ? '#1d4ed8' : '#ea580c' }} />
            </div>
          </div>
        ))}
        <p className="m-0 flex justify-between text-xs text-fd-muted-foreground">
          <span>50% solved</span>
          <span>80%</span>
        </p>
      </div>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        {a === b ? (
          'Choose two different rows.'
        ) : (
          <>
            Difference: {Math.abs(r.gap).toFixed(1)} points ± {r.range.toFixed(1)}. <strong>{r.clear ? `${r.gap > 0 ? first.model : second.model} is ahead.` : 'No clear winner.'}</strong>
            <br />
            {Math.abs(times - 1) < 0.05 ? 'Both cost about the same.' : `${dearer.model} costs about ${times < 10 ? times.toFixed(1) : Math.round(times)} times as much.`}
          </>
        )}
      </p>
      <figcaption className="mt-2 text-xs text-fd-muted-foreground">Terminal-Bench 4.1, read on 27 December 2026, highest settings. Costs of the whole test run, rounded.</figcaption>
    </figure>
  );
}
