'use client';

import { useState } from 'react';
import { BUGS, HARNESSES, solved, type HarnessId } from '@/lib/samemodel';

const button = 'rounded border border-fd-border px-2 py-0.5 text-xs hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';

export function SameModel() {
  const [id, setId] = useState<HarnessId>(0);
  const n = solved(id);

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0 font-medium">The model stays the same. You only change what is around it.</p>
      <div className="mt-2 flex flex-wrap gap-1" role="group" aria-label="Harness">
        {HARNESSES.map((h) => (
          <button key={h.id} type="button" className={button} aria-pressed={h.id === id} onClick={() => setId(h.id)}>
            {h.name}
          </button>
        ))}
      </div>
      <p className="m-0 mt-3">{HARNESSES[id].adds}</p>
      <ul className="m-0 mt-3 list-none space-y-1 p-0">
        {BUGS.map((b) => {
          const ok = b.from <= id;
          return (
            <li key={b.name} className="rounded border border-fd-border px-3 py-1.5">
              <div className="flex justify-between gap-3">
                <code className="text-xs">{b.name}</code>
                <strong className={ok ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}>{ok ? 'repaired' : 'still broken'}</strong>
              </div>
              <div className="font-mono text-xs text-fd-muted-foreground [overflow-wrap:anywhere]">{b.code}</div>
              {b.from === id && b.message && <div className="mt-0.5 text-xs">What was missing: {b.message}</div>}
            </li>
          );
        })}
      </ul>
      <div role="status" data-testid="same-model" className="mt-3 rounded bg-fd-muted p-3 font-medium">
        {n} of {BUGS.length} bugs repaired. {id === 3 ? 'Not one number in the model has changed.' : 'Add the next part.'}
      </div>
    </figure>
  );
}
