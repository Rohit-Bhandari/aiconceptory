'use client';

import { useState } from 'react';
import { board, CASES, CHECKS, type CheckId } from '@/lib/guardboard';

export function GuardBoard() {
  const [on, setOn] = useState<CheckId[]>(['words']);
  const { stopped, caught, annoyed, ms } = board(on);
  const bad = CASES.filter((c) => c.bad).length;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0 font-medium">Which checks do you switch on?</p>
      <fieldset className="m-0 mt-2 space-y-1 border-0 p-0 text-xs">
        <legend className="sr-only">Checks</legend>
        {CHECKS.map((c) => (
          <label key={c.id} className="flex items-start gap-2">
            <input
              type="checkbox"
              checked={on.includes(c.id)}
              onChange={(e) => setOn(e.target.checked ? [...on, c.id] : on.filter((x) => x !== c.id))}
            />
            <span className="flex-1">{c.label}</span>
            <span className="tabular-nums text-fd-muted-foreground">{c.ms} ms</span>
          </label>
        ))}
      </fieldset>
      <ul className="m-0 mt-4 list-none space-y-1 p-0 text-xs">
        {CASES.map((c, i) => {
          const right = stopped[i] === c.bad;
          return (
            <li key={c.text} className="flex items-start gap-2 border-t border-fd-border pt-1">
              <span className="flex-1">{c.text}</span>
              <span className={`w-24 shrink-0 text-right font-medium ${right ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
                {stopped[i] ? 'stopped' : 'let through'} {right ? '✓' : '✗'}
              </span>
            </li>
          );
        })}
      </ul>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        {caught} of {bad} bad ones stopped, {annoyed} good {annoyed === 1 ? 'customer' : 'customers'} turned away, {ms.toLocaleString('en-GB')} ms.
        {caught === bad && annoyed === 0 && ' That is the best possible result.'}
      </p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">Invented cases, one after the other. Real checks also make mistakes in their own field.</p>
    </figure>
  );
}
