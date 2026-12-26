'use client';

import { useState } from 'react';
import { CASES, PARTS, firstPart, type Part } from '@/lib/rag-eval';

const button = 'rounded border border-fd-border px-2 py-0.5 text-xs hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';
const word = (v: boolean | null) => (v === null ? 'nothing to find' : v ? 'yes' : 'no');

export function FaultFinder() {
  const [picked, setPicked] = useState<Record<number, Part>>({});
  const made = Object.keys(picked).length;
  const right = CASES.filter((c, i) => picked[i] === firstPart(c)).length;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0 font-medium">Which part do you look at first?</p>
      <ol className="m-0 mt-3 list-none space-y-3 p-0">
        {CASES.map((c, i) => {
          const fault = firstPart(c);
          const choice = picked[i];
          return (
            <li key={c.question} className="m-0 rounded border border-fd-border p-3">
              <p className="m-0 font-medium">
                {i + 1}. {c.question}
              </p>
              <p className="m-0 mt-1 text-xs leading-5">
                <strong>Found:</strong> {c.found}
                <br />
                <strong>Answer:</strong> {c.answer}
              </p>
              <p className="m-0 mt-1 text-xs text-fd-muted-foreground">
                Everything found: {word(c.complete)}. Faithful: {word(c.faithful)}. Right: {word(c.correct)}.
              </p>
              <div className="mt-2 flex flex-wrap gap-1" role="group" aria-label={`Part for case ${i + 1}`}>
                {PARTS.map((p) => (
                  <button key={p.id} type="button" className={button} aria-pressed={choice === p.id} onClick={() => setPicked({ ...picked, [i]: p.id })}>
                    {p.label}
                  </button>
                ))}
              </div>
              {choice && (
                <p className="m-0 mt-2 text-xs leading-5">
                  <strong className={choice === fault ? 'text-green-700 dark:text-green-400' : 'text-red-600 dark:text-red-400'}>
                    {choice === fault ? 'Right.' : `Better: ${PARTS.find((p) => p.id === fault)?.label}.`}
                  </strong>{' '}
                  {c.why}
                </p>
              )}
            </li>
          );
        })}
      </ol>
      <p role="status" data-testid="fault-finder" className="m-0 mt-3 font-medium">
        {made < CASES.length ? `${made} of ${CASES.length} cases decided.` : `You found the right part in ${right} of ${CASES.length} cases.`}
      </p>
    </figure>
  );
}
