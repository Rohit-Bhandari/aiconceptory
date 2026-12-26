'use client';

import { useState } from 'react';
import { STEPS, counts, type Step, type Way } from '@/lib/crashpoint';

const button = 'rounded border border-fd-border px-2 py-0.5 text-xs hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';
const NAMES: Record<Step, string> = {
  quotes: 'Ask three suppliers for prices',
  choose: 'The model chooses one',
  order: 'Order the parts',
  mail: 'Email the manager',
};
const WAYS: { v: Way; name: string }[] = [
  { v: 'over', name: 'Start again from the beginning' },
  { v: 'status', name: 'Status after each step' },
  { v: 'number', name: 'Status and a fixed number' },
];

export function CrashPoint() {
  const [crash, setCrash] = useState(3);
  const [way, setWay] = useState<Way>('over');
  const n = counts(crash, way);
  const problems = [
    n.order > 1 && 'The parts are ordered twice.',
    n.mail > 1 && 'The manager gets two emails.',
    n.choose > 1 && 'The model is asked again, and may choose somebody else.',
    n.quotes > 1 && 'The prices are asked for again.',
  ].filter(Boolean) as string[];
  const bad = n.order > 1 || n.mail > 1;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0 font-medium">The program crashes, and is started again. What happens twice?</p>
      <div className="mt-2 flex flex-wrap items-center gap-1" role="group" aria-label="Crash directly after step">
        <span className="mr-1 text-xs text-fd-muted-foreground">Crash directly after step:</span>
        {STEPS.map((s, i) => (
          <button key={s} type="button" className={button} aria-pressed={crash === i + 1} onClick={() => setCrash(i + 1)}>
            {i + 1}
          </button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1" role="group" aria-label="Built with">
        <span className="mr-1 text-xs text-fd-muted-foreground">Built with:</span>
        {WAYS.map((w) => (
          <button key={w.v} type="button" className={button} aria-pressed={way === w.v} onClick={() => setWay(w.v)}>
            {w.name}
          </button>
        ))}
      </div>
      <ol className="m-0 mt-4 list-none space-y-1 p-0">
        {STEPS.map((s, i) => (
          <li key={s} className={`m-0 flex items-center justify-between gap-2 rounded border px-3 py-1.5 text-xs ${n[s] > 1 ? (s === 'order' || s === 'mail' ? 'border-red-600 dark:border-red-400' : 'border-amber-500') : 'border-fd-border'}`}>
            <span>
              {i + 1}. {NAMES[s]}
              {crash === i + 1 && <span className="ml-2 font-semibold">⚡ crash</span>}
            </span>
            <span className="shrink-0 tabular-nums">{n[s]}×</span>
          </li>
        ))}
      </ol>
      <div role="status" data-testid="crash-point" className={`mt-3 rounded border-l-4 bg-fd-muted p-3 font-medium ${bad ? 'border-red-600 dark:border-red-400' : problems.length ? 'border-amber-500' : 'border-green-600 dark:border-green-400'}`}>
        {problems.length ? problems.join(' ') : 'Everything happens exactly once.'}
      </div>
    </figure>
  );
}
