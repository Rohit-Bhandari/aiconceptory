'use client';

import { useState } from 'react';
import { KINDS, TOTAL, WAYS, expected, sum, type Kind, type Plan, type Way } from '@/lib/readtwenty';

const START: Plan = { random: 20, steps: 0, toolError: 0, again: 0, check: 0 };
const button = 'h-7 w-7 rounded border border-fd-border hover:bg-fd-accent disabled:opacity-40';

export function ReadTwenty() {
  const [plan, setPlan] = useState<Plan>(START);
  const used = sum(plan);
  const found = expected(plan);
  const total = sum(found);
  const missing = (Object.keys(KINDS) as Kind[]).filter((k) => found[k] < 1);
  const change = (w: Way, by: number) => setPlan({ ...plan, [w]: plan[w] + by });

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0 font-medium">1,000 runs yesterday, 60 of them bad. You have time to read 20.</p>
      <p className="m-0 mt-1 text-xs text-fd-muted-foreground">
        Still free: <strong data-testid="free">{TOTAL - used}</strong>. Take runs away from one row, and give them to another.
      </p>
      <ul className="m-0 mt-3 list-none space-y-1.5 p-0 text-xs">
        {(Object.keys(WAYS) as Way[]).map((w) => (
          <li key={w} className="flex items-center justify-between gap-3 border-t border-fd-border pt-1.5">
            <span>
              {WAYS[w].label} <span className="text-fd-muted-foreground">({w === 'random' ? 'from all' : `marks ${WAYS[w].marked}`})</span>
            </span>
            <span className="flex shrink-0 items-center gap-1.5">
              <button type="button" className={button} aria-label={`Fewer: ${WAYS[w].label}`} disabled={plan[w] === 0} onClick={() => change(w, -5)}>−</button>
              <strong data-testid={`n-${w}`} className="w-5 text-center tabular-nums">{plan[w]}</strong>
              <button type="button" className={button} aria-label={`More: ${WAYS[w].label}`} disabled={used + 5 > TOTAL} onClick={() => change(w, 5)}>+</button>
            </span>
          </li>
        ))}
      </ul>
      <p className="m-0 mt-4 font-medium">
        Bad runs that you will find, on average: <span data-testid="total" className="tabular-nums">{total.toFixed(1)}</span>
      </p>
      <ul className="m-0 mt-2 list-none space-y-1.5 p-0 text-xs">
        {(Object.keys(KINDS) as Kind[]).map((k) => (
          <li key={k}>
            <span className="flex justify-between gap-3">
              <span>{KINDS[k]}</span>
              <span data-testid={k} className="tabular-nums">{found[k].toFixed(1)}</span>
            </span>
            <span className="mt-0.5 block h-1.5 rounded bg-fd-muted">
              <span className="block h-1.5 rounded bg-green-700 dark:bg-green-400" style={{ width: `${Math.min(100, (found[k] / 15) * 100)}%` }} />
            </span>
          </li>
        ))}
      </ul>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        {used === 0
          ? 'You are not reading anything. This is what most teams do.'
          : missing.length === 0
            ? 'On average, you meet every kind at least once. Five random runs stay in the plan for the kinds that nobody has thought of yet.'
            : `Of these, you find less than one on average: ${missing.map((k) => KINDS[k].toLowerCase()).join('; ')}.`}
      </p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">Invented numbers. A run that is marked twice is counted twice here.</p>
    </figure>
  );
}
