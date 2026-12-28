'use client';

import { useState } from 'react';
import { CAPACITY, PEOPLE, wave, type Policy } from '@/lib/retrywave';

const POLICIES: { id: Policy; label: string }[] = [
  { id: 'once', label: 'Again after one second' },
  { id: 'fixed', label: 'Again after five seconds' },
  { id: 'double', label: 'After 2, then 4, then 8 seconds' },
  { id: 'random', label: 'The same idea, but each one waits for a random time' },
];
const TRIES = [2, 4] as const;

export function RetryWave() {
  const [policy, setPolicy] = useState<Policy>('once');
  const [tries, setTries] = useState<number>(4);
  const [second, setSecond] = useState(false);
  const { load, lost, calls, last } = wave(policy, tries, second ? 100 : 0);
  const top = Math.max(...load);
  const n = (x: number) => Math.round(x).toLocaleString('en-GB');

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <fieldset className="m-0 border-0 p-0">
          <legend className="font-medium">When does the program try again?</legend>
          <div className="mt-2 space-y-1 text-xs">
            {POLICIES.map((p) => (
              <label key={p.id} className="flex items-start gap-2">
                <input type="radio" name="policy" className="mt-0.5" checked={policy === p.id} onChange={() => setPolicy(p.id)} />
                {p.label}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="m-0 border-0 p-0">
          <legend className="font-medium">How often at most?</legend>
          <div className="mt-2 space-y-1 text-xs">
            {TRIES.map((t) => (
              <label key={t} className="flex items-center gap-2">
                <input type="radio" name="tries" checked={tries === t} onChange={() => setTries(t)} />
                {t} tries
              </label>
            ))}
            <label className="flex items-start gap-2 pt-1">
              <input type="checkbox" className="mt-0.5" checked={second} onChange={(e) => setSecond(e.target.checked)} />
              A second provider helps (100 more per second)
            </label>
          </div>
        </fieldset>
      </div>
      <div className="mt-4 flex h-28 items-end gap-px" role="img" aria-label={`Requests per second for ${load.length} seconds. The highest value is ${n(top)}.`}>
        {load.map((x, i) => (
          <div key={i} className={`flex-1 ${x > CAPACITY + (second ? 100 : 0) ? 'bg-red-600 dark:bg-red-400' : 'bg-green-600 dark:bg-green-500'}`} style={{ height: `${(100 * x) / PEOPLE}%` }} />
        ))}
      </div>
      <div className="flex justify-between text-xs text-fd-muted-foreground">
        <span>10:00:00</span>
        <span>40 seconds later</span>
      </div>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        <strong>{lost < 0.5 ? 'Everybody gets an answer.' : `${n(lost)} of 1,000 people get nothing.`}</strong> {n(calls)} requests were needed, the last one after {last} seconds.
        {lost > 1 && policy !== 'random' && ' They all come back at the same moment, again and again.'}
      </p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">Red: more than the provider manages (150 per second). Calculated with averages, 1,000 people ask in the first second.</p>
    </figure>
  );
}
