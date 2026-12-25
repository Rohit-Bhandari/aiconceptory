'use client';

import { useState } from 'react';
import raw from '@/lib/data/agent-runs.json';
import { limited, type AgentCase } from '@/lib/agent-run';

const cases = raw as AgentCase[];
const LIMITS = [1, 2, 3, 4, 5, 6];
const button = 'rounded border border-fd-border px-2 py-0.5 hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';
const mark = (ok: boolean) => (ok ? 'Right.' : 'Wrong.');

export function AgentRun() {
  const [c, setC] = useState(0);
  const [allowed, setAllowed] = useState(1);
  const run = cases[c];
  const { rounds, ending, stopped, tokens } = limited(run, allowed);

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <div className="flex flex-wrap gap-1" role="group" aria-label="Question">
        {cases.map((x, i) => (
          <button key={x.name} type="button" aria-pressed={i === c} onClick={() => setC(i)} className={button}>
            {x.name}
          </button>
        ))}
      </div>
      <p className="m-0 mt-3 font-medium">{run.question}</p>
      <p className="m-0 mt-1 text-xs text-fd-muted-foreground">Right answer: {run.expected}</p>
      <div className="mt-3 flex flex-wrap items-center gap-1" role="group" aria-label="Rounds allowed">
        <span className="mr-1">Rounds allowed:</span>
        {LIMITS.map((n) => (
          <button key={n} type="button" aria-pressed={n === allowed} onClick={() => setAllowed(n)} className={`${button} tabular-nums`}>
            {n}
          </button>
        ))}
      </div>
      <ol className="m-0 mt-3 list-none space-y-2 p-0">
        {rounds.map((r, i) => (
          <li key={i} className="m-0 rounded border border-fd-border p-2">
            <p className="m-0 break-words">
              <span className="font-semibold">{i + 1}. {r.tool === 'SQL' ? 'Database' : 'Notes'}:</span> {r.tool === 'SQL' ? <code className="text-xs">{r.lookup}</code> : r.lookup}
            </p>
            {r.facts.length ? (
              <ul className="m-0 mt-1 list-disc pl-5 text-xs leading-5 text-fd-muted-foreground">
                {r.facts.map((f) => (
                  <li key={f} className="m-0 break-words">{f}</li>
                ))}
              </ul>
            ) : (
              <p className="m-0 mt-1 text-xs text-fd-muted-foreground">Nothing new.</p>
            )}
          </li>
        ))}
      </ol>
      <div role="status" data-testid="agent-run" className="mt-3 space-y-1">
        <p className="m-0">
          {stopped ? 'The limit is reached. ' : `The agent stops by itself after ${rounds.length} ${rounds.length === 1 ? 'round' : 'rounds'}. `}
          Answer: <strong>{ending.text}</strong>. {mark(ending.ok)}
        </p>
        <p className="m-0">
          Tokens: <span className="tabular-nums">{tokens.toLocaleString('en-GB')}</span>. One normal search needs {run.single.tokens.toLocaleString('en-GB')} and answers: “{run.single.text}”. {mark(run.single.ok)}
        </p>
      </div>
      <p className="m-0 mt-3 text-xs text-fd-muted-foreground">Recorded runs of a small language model in the made-up zoo from the notebook.</p>
    </figure>
  );
}
