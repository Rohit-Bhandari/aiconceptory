'use client';

import { useState } from 'react';
import { PLACES, trace } from '@/lib/erasure-trace';

const button = 'rounded border border-fd-border px-2 py-0.5 hover:bg-fd-accent';

export function ErasureTrace() {
  const [done, setDone] = useState<Set<string>>(new Set());
  const { left, returns } = trace(done);
  const toggle = (id: string) => {
    const next = new Set(done);
    if (!next.delete(id)) next.add(id);
    setDone(next);
  };
  let verdict = `She is still in ${left.length} ${left.length === 1 ? 'place' : 'places'}.`;
  if (left.length === 0) verdict = returns.length ? 'She is gone, but she can come back.' : 'She is gone, and she stays gone. The backup copies run out after 35 days.';

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <div className="flex flex-wrap gap-1">
        <button type="button" className={button} onClick={() => setDone(new Set(['document', 'pieces']))}>
          What most teams do
        </button>
        <button type="button" className={button} onClick={() => setDone(new Set(PLACES.map((p) => p.id)))}>
          Everything
        </button>
        <button type="button" className={button} onClick={() => setDone(new Set())}>
          Start again
        </button>
      </div>
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        <fieldset className="m-0 border-0 p-0">
          <legend className="mb-1 p-0 font-medium">Clean these places</legend>
          {PLACES.map((p) => (
            <label key={p.id} className="flex items-start gap-2 py-0.5">
              <input type="checkbox" checked={done.has(p.id)} onChange={() => toggle(p.id)} className="mt-1 accent-fd-primary" />
              <span>{p.id === 'list' ? `Write her document numbers on the list of deleted ones` : p.name}</span>
            </label>
          ))}
        </fieldset>
        <div>
          <p role="status" data-testid="erasure-trace" className="m-0 font-medium">
            {verdict}
          </p>
          <ul className="m-0 mt-2 list-none space-y-1.5 p-0" aria-label="What is left">
            {left.map((p) => (
              <li key={p.id} className="m-0 rounded border border-fd-border p-2" style={{ borderLeft: '4px solid #dc2626' }}>
                {p.still}
              </li>
            ))}
            {returns.map((r) => (
              <li key={r} className="m-0 rounded border border-fd-border p-2" style={{ borderLeft: '4px solid #d97706' }}>
                {r}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </figure>
  );
}
