'use client';

import { useState } from 'react';
import data from '@/lib/data/speculative.json';

const TASKS = ['write a story', 'rewrite code'];
const DRAFTS = [
  { id: 'small model', label: 'small model, 4 guesses' },
  { id: 'copy', label: 'copy from the text, 8 guesses' },
];
type Round = [string[], string];

export function SpecReplay() {
  const [task, setTask] = useState(TASKS[0]);
  const [draft, setDraft] = useState(DRAFTS[0].id);
  const rounds = data.find((r) => r.task === task && r.draft === draft)!.rounds as unknown as Round[];
  const free = rounds.reduce((s, [a]) => s + a.length, 0);
  const button = 'rounded border border-fd-border px-2 py-0.5 hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Task">
        <span className="mr-1">Task:</span>
        {TASKS.map((x) => (
          <button key={x} type="button" aria-pressed={x === task} onClick={() => setTask(x)} className={button}>
            {x}
          </button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1" role="group" aria-label="Draft">
        <span className="mr-1">Draft:</span>
        {DRAFTS.map((x) => (
          <button key={x.id} type="button" aria-pressed={x.id === draft} onClick={() => setDraft(x.id)} className={button}>
            {x.label}
          </button>
        ))}
      </div>
      <div className="mt-4 max-h-64 overflow-y-auto rounded bg-fd-muted p-3 font-mono text-xs leading-6 whitespace-pre-wrap" tabIndex={0} aria-label="Text of the run">
        {rounds.map(([accepted, own], i) => (
          <span key={i}>
            {accepted.length > 0 && <span className="bg-green-600/20 text-green-800 dark:text-green-300">{accepted.join('')}</span>}
            <span className="bg-orange-600/25 text-orange-800 dark:text-orange-300">{own}</span>
          </span>
        ))}
      </div>
      <p className="m-0 mt-2 flex flex-wrap gap-x-4 gap-y-1">
        <span className="text-green-800 dark:text-green-300">green: guessed and accepted</span>
        <span className="text-orange-800 dark:text-orange-300">orange: written by the large model</span>
      </p>
      <div role="status" data-testid="spec-replay" className="mt-4 tabular-nums">
        <p className="m-0 text-lg font-semibold">
          {rounds.length} passes of the large model for {free + rounds.length} tokens
        </p>
        <p className="m-0 mt-1">
          {((free + rounds.length) / rounds.length).toFixed(1)} tokens per pass. Without a draft, it is always one. The text is exactly the same.
        </p>
      </div>
      <p className="m-0 mt-3 text-xs text-fd-muted-foreground">Recorded runs: SmolLM2-360M writes, SmolLM2-135M guesses. The guesses of the small model take time too, copying does not. In the code task, a variable should have been renamed. Our small writer forgets it, with and without a draft.</p>
    </figure>
  );
}
