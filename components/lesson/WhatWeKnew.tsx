'use client';

import { useState } from 'react';
import { live, ROWS, trainingValue, type How } from '@/lib/whatweknew';

const HOWS: { id: How; label: string }[] = [
  { id: 'today', label: 'Take the value from the table as it is today' },
  { id: 'happened', label: 'Count what had happened by then' },
  { id: 'known', label: 'Count what we knew by then' },
];

export function WhatWeKnew() {
  const [how, setHow] = useState<How>('today');
  const [nightly, setNightly] = useState(false);
  const right = ROWS.filter((r) => trainingValue(r.t, how, nightly) === live(r.t)).length;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <fieldset className="m-0 border-0 p-0">
        <legend className="font-medium">How do you fill &quot;complaints in the last 30 days&quot;?</legend>
        <div className="mt-2 space-y-1 text-xs">
          {HOWS.map((h) => (
            <label key={h.id} className="flex items-center gap-2">
              <input type="radio" name="as-of" checked={how === h.id} onChange={() => setHow(h.id)} />
              {h.label}
            </label>
          ))}
        </div>
      </fieldset>
      <label className={`mt-3 flex items-center gap-2 text-xs ${how === 'today' ? 'opacity-50' : ''}`}>
        <input type="checkbox" disabled={how === 'today'} checked={nightly} onChange={(e) => setNightly(e.target.checked)} />
        And only up to the last midnight, as the live value is calculated at night
      </label>
      <table className="mt-4 w-full text-xs">
        <thead>
          <tr className="text-left text-fd-muted-foreground">
            <th className="py-1 pr-2 font-normal">Prediction on</th>
            <th className="py-1 pr-2 text-right font-normal">The model saw live</th>
            <th className="py-1 text-right font-normal">In your training data</th>
          </tr>
        </thead>
        <tbody>
          {ROWS.map((r) => {
            const mine = trainingValue(r.t, how, nightly);
            const ok = mine === live(r.t);
            return (
              <tr key={r.t} className="border-t border-fd-border">
                <td className="py-1.5 pr-2">{r.label}</td>
                <td className="py-1.5 pr-2 text-right tabular-nums">{live(r.t)}</td>
                <td className={`py-1.5 text-right font-medium tabular-nums ${ok ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
                  {mine} {ok ? '✓' : '✗'}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        {right === 4 ? 'All four rows are right. The model learns from exactly what it will see later.' : `${right} of 4 rows are right.${how === 'today' ? ' The model learns from the future.' : ''}`}
      </p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">Complaints: day 3 at noon. Day 10, by letter, entered on day 12. Day 20 at 2 pm. Day 28. Today is day 31.</p>
    </figure>
  );
}
