'use client';

import { useState } from 'react';
import { STRATEGIES, play, type StrategyId } from '@/lib/lostanswer';

const button = 'rounded border border-fd-border px-2 py-0.5 text-xs hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';
const WORLDS = [
  { arrived: true, title: 'The order had arrived' },
  { arrived: false, title: 'The order never arrived' },
];

export function LostAnswer() {
  const [id, setId] = useState<StrategyId>('again');
  const results = WORLDS.map((w) => ({ ...w, ...play(id, w.arrived) }));
  const good = results.every((r) => r.loans === 1 && r.told === 1);

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0 font-medium">Anna wants one violin. The answer gets lost. What should the agent do?</p>
      <div className="mt-2 flex flex-wrap gap-1" role="group" aria-label="What the agent does">
        {STRATEGIES.map((s) => (
          <button key={s.id} type="button" className={button} aria-pressed={s.id === id} onClick={() => setId(s.id)}>
            {s.name}
          </button>
        ))}
      </div>
      <p className="m-0 mt-3">The agent cannot know in which of these two worlds it is:</p>
      <div className="mt-2 grid gap-3 sm:grid-cols-2">
        {results.map((r) => (
          <div key={r.title} className="rounded border border-fd-border p-3">
            <p className="m-0 font-medium">{r.title}</p>
            <ol className="m-0 mt-2 list-none space-y-0.5 p-0 font-mono text-xs">
              {r.log.map((l, i) => (
                <li key={i}>
                  {i + 1}. {l}
                </li>
              ))}
            </ol>
            <p className="m-0 mt-2">
              Violins lent: <strong>{r.loans}</strong>. The user hears: {r.told ? '“done”' : '“failed”'}.
            </p>
            <p className="m-0 mt-1">{r.loans === r.told && r.told === 1 ? 'Right.' : r.loans > 1 ? 'Wrong: one too many.' : r.loans !== r.told ? 'Wrong: it was done.' : 'True, but the work is not done.'}</p>
          </div>
        ))}
      </div>
      <div role="status" data-testid="lost-answer" className="mt-3 rounded bg-fd-muted p-3 font-medium">
        {good ? 'Right in both worlds.' : 'Not right in both worlds. Try another way.'}
      </div>
    </figure>
  );
}
