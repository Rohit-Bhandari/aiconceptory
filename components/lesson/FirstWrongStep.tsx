'use client';

import { useState } from 'react';
import { CASES, judge } from '@/lib/firstwrong';

const SAY = {
  right: 'Yes, here it began.',
  late: 'Something is wrong here, but it is already a consequence. Look further up.',
  early: 'This step was still in order. Look further down.',
};

export function FirstWrongStep() {
  const [n, setN] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const c = CASES[n];
  const result = picked === null ? null : judge(c, picked);
  const go = (i: number) => {
    setN(i);
    setPicked(null);
  };

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <div className="flex flex-wrap gap-1" role="group" aria-label="Case">
        {CASES.map((x, i) => (
          <button
            key={x.id}
            type="button"
            aria-pressed={i === n}
            onClick={() => go(i)}
            className="rounded border border-fd-border px-2 py-0.5 text-xs hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold"
          >
            Case {i + 1}
          </button>
        ))}
      </div>
      <p className="m-0 mt-3"><strong>Task:</strong> {c.task}</p>
      <p className="m-0 mt-1"><strong>What happened:</strong> {c.end}</p>
      <p className="m-0 mt-3 text-xs text-fd-muted-foreground">Click the step where it first went wrong.</p>
      <ol className="m-0 mt-1 list-none space-y-1 p-0 text-xs">
        {c.steps.map((s, i) => (
          <li key={i}>
            <button
              type="button"
              aria-pressed={i === picked}
              onClick={() => setPicked(i)}
              className={`flex w-full gap-2 rounded border-l-4 bg-fd-muted px-2 py-1.5 text-left hover:bg-fd-accent ${
                i === picked ? (result === 'right' ? 'border-green-700 dark:border-green-400' : 'border-amber-600') : 'border-fd-border'
              }`}
            >
              <span className="w-10 shrink-0 text-fd-muted-foreground">{s.who === 'model' ? 'Model' : 'Tool'}</span>
              <span className="min-w-0 break-words">{s.text}</span>
            </button>
          </li>
        ))}
      </ol>
      <div data-testid="verdict" aria-live="polite" className="mt-3 rounded border border-fd-border p-2">
        {result === null ? (
          <p className="m-0">Not chosen yet.</p>
        ) : (
          <>
            <p className="m-0 font-medium">{SAY[result]}</p>
            {result === 'right' && (
              <>
                <p className="m-0 mt-1">{c.why}</p>
                <p className="m-0 mt-1"><strong>Repair:</strong> {c.repair}</p>
              </>
            )}
          </>
        )}
      </div>
    </figure>
  );
}
