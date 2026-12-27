'use client';

import { useState } from 'react';
import { CHANGES, MINUTES, note, rerun, STEPS } from '@/lib/stepsagain';

const NAMES: Record<(typeof STEPS)[number], string> = { clean: 'Clean', split: 'Split', train: 'Train', evaluate: 'Evaluate' };
const OPTIONS = [...CHANGES.map((c) => ({ id: c.id, label: c.label })), { id: 'library', label: 'A new version of a library' }];
const time = (m: number) => (m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`);

export function StepsAgain() {
  const [id, setId] = useState('nothing');
  const [lock, setLock] = useState(false);
  const ran = rerun(id, lock);
  const total = ran.reduce((a, i) => a + MINUTES[i], 0);
  const all = MINUTES.reduce((a, b) => a + b, 0);
  const trap = id === 'library' && !lock;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <fieldset className="m-0 border-0 p-0">
        <legend className="font-medium">What has changed since the last run?</legend>
        <div className="mt-2 grid gap-1 text-xs sm:grid-cols-2">
          {OPTIONS.map((o) => (
            <label key={o.id} className="flex items-center gap-2">
              <input type="radio" name="dvc-change" checked={id === o.id} onChange={() => setId(o.id)} />
              {o.label}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="mt-3 flex items-center gap-2 text-xs">
        <input type="checkbox" checked={lock} onChange={(e) => setLock(e.target.checked)} />
        Also watch the list of libraries
      </label>
      <ol className="m-0 mt-4 grid list-none grid-cols-2 gap-2 p-0 text-xs sm:grid-cols-4">
        {STEPS.map((s, i) => {
          const runs = ran.includes(i);
          return (
            <li key={s} data-testid={`step-${s}`} className={`m-0 rounded border p-2 ${runs ? 'border-amber-600 bg-amber-500/10' : 'border-fd-border'}`}>
              <span className="block font-medium">{NAMES[s]}</span>
              <span className="text-fd-muted-foreground">{runs ? `runs again, ${time(MINUTES[i])}` : 'stays as it is'}</span>
            </li>
          );
        })}
      </ol>
      <p data-testid="verdict" aria-live="polite" className={`m-0 mt-3 rounded border p-2 ${trap ? 'border-red-700 dark:border-red-400' : 'border-fd-border'}`}>
        <strong>{total === 0 ? 'No waiting.' : `${time(total)} instead of ${time(all)}.`}</strong> {note(id, lock)}
      </p>
    </figure>
  );
}
