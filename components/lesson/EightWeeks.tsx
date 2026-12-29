'use client';

import { useState } from 'react';
import { BUDGET, NOISE, plan, WORK, type Work } from '@/lib/eightweeks';

const PLANS: { l: string; v: Work[] }[] = [
  { l: 'Straight to the deep network', v: ['weather', 'deep'] },
  { l: 'Clear the list', v: [] },
];

export function EightWeeks() {
  const [done, setDone] = useState<Work[]>(['weather', 'deep']);
  const r = plan(done);
  const free = BUDGET - r.weeks;
  const bar = (label: string, value: number) => (
    <div className="mt-2">
      <div className="flex justify-between text-xs">
        <span>{label}</span>
        <span className="tabular-nums">{value} guests off per day</span>
      </div>
      <div className="mt-0.5 h-2 rounded bg-fd-muted">
        <div className="flex h-2 overflow-hidden rounded" style={{ width: `${(value / 710) * 100}%` }}>
          <div className="bg-fd-muted-foreground/50" style={{ width: `${(NOISE / value) * 100}%` }} />
          <div className="flex-1 bg-fd-primary" />
        </div>
      </div>
    </div>
  );
  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0 font-medium">You have {BUDGET} weeks. What do you do?</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {PLANS.map((p) => (
          <button key={p.l} type="button" onClick={() => setDone(p.v)} className="rounded border border-fd-border px-2 py-1 text-xs hover:bg-fd-accent">{p.l}</button>
        ))}
      </div>
      <div className="mt-3 space-y-1.5">
        {WORK.map((w) => (
          <label key={w.id} className="flex items-start gap-2">
            <input type="checkbox" className="mt-1" checked={done.includes(w.id)} onChange={(e) => setDone(e.target.checked ? [...done, w.id] : done.filter((x) => x !== w.id))} />
            <span className="flex-1">{w.name}</span>
            <span className="whitespace-nowrap text-xs tabular-nums text-fd-muted-foreground">{w.weeks === 0.5 ? '½' : w.weeks === 1.5 ? '1½' : w.weeks} {w.weeks <= 1 ? 'week' : 'weeks'}</span>
          </label>
        ))}
      </div>
      <div className="mt-4">
        {bar('In the test, in spring', r.test)}
        {bar('In August, a counter breaks', r.august)}
      </div>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        <strong>{r.fits ? `${free} ${free === 1 ? 'week' : 'weeks'} left.` : `${-free} ${free === -1 ? 'week' : 'weeks'} too many.`}</strong>{' '}
        {!r.fits
          ? 'Something has to go.'
          : r.august <= NOISE + 10
            ? 'Nobody can do better. What is left is chance.'
            : r.august - r.test > 100
              ? 'And nobody notices when the counter breaks.'
              : r.test > 200
                ? 'There are still simple things lying around.'
                : 'This is a good summer.'}
      </p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">Grey is chance: about {NOISE} guests a day that nobody can predict. All numbers are invented.</p>
    </figure>
  );
}
