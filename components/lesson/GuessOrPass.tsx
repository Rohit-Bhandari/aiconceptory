'use client';

import { useState } from 'react';
import { exam, limit, PENALTIES } from '@/lib/guessorpass';

export function GuessOrPass() {
  const [penalty, setPenalty] = useState<(typeof PENALTIES)[number]>(0);
  const [vain, setVain] = useState(false);
  const { right, wrong, pass } = exam(penalty, vain);
  const answered = right + wrong;
  const bars = [
    ['Right', right, 'bg-green-700 dark:bg-green-400'],
    ['Wrong', wrong, 'bg-red-700 dark:bg-red-400'],
    ['“I don’t know”', pass, 'bg-fd-muted-foreground'],
  ] as const;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0 font-medium">You set the marks. The model takes the exam</p>
      <fieldset className="m-0 mt-3 border-0 p-0 text-xs">
        <legend className="p-0 text-fd-muted-foreground">Right: +1. “I don’t know”: 0. A wrong answer costs:</legend>
        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
          {PENALTIES.map((p) => (
            <label key={p} className="flex items-center gap-1.5">
              <input type="radio" name="guess-penalty" checked={p === penalty} onChange={() => setPenalty(p)} />
              {p === 0 ? 'nothing' : `${p} ${p === 1 ? 'point' : 'points'}`}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="mt-3 flex items-start gap-2 text-xs">
        <input type="checkbox" checked={vain} onChange={(e) => setVain(e.target.checked)} />
        The model overestimates itself
      </label>
      <ul className="m-0 mt-4 list-none space-y-2 p-0">
        {bars.map(([label, v, colour]) => (
          <li key={label}>
            <span className="flex justify-between gap-2">
              <span>{label}</span>
              <span data-testid={label === 'Right' ? 'right' : label === 'Wrong' ? 'wrong' : 'pass'} className="font-semibold tabular-nums">{Math.round(v)}</span>
            </span>
            <span className="mt-0.5 block h-2 rounded bg-fd-muted">
              <span className={`block h-2 rounded ${colour}`} style={{ width: `${v}%` }} />
            </span>
          </li>
        ))}
      </ul>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        {penalty === 0
          ? 'Guessing costs nothing, so it always guesses.'
          : `It only answers if it feels more than ${Math.round(limit(penalty) * 100)}% sure.`}{' '}
        Of its answers, {Math.round((wrong / answered) * 100)}% are wrong.
      </p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">100 questions, invented numbers. The knowledge of the model is always the same. Only the marks change.</p>
    </figure>
  );
}
