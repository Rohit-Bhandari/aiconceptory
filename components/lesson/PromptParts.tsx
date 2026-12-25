'use client';

import { useState } from 'react';
import data from '@/lib/data/prompt-parts.json';

const PARTS = ['Form of the answer', 'What if something is missing?', 'Three examples'];
const COLOURS = ['#2563eb', '#ea580c', '#15803d'];

export function PromptParts() {
  const [on, setOn] = useState([0, 0, 0]);
  const [message, setMessage] = useState(0);
  const run = data.runs.find((r) => r.parts.join() === on.join())!;
  const button = 'rounded border border-fd-border px-2 py-0.5 hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <div role="group" aria-label="Parts of the prompt">
        <p className="m-0">Add parts to the prompt:</p>
        <div className="mt-1 flex flex-wrap gap-1">
          {PARTS.map((name, i) => (
            <button key={name} type="button" aria-pressed={on[i] === 1} onClick={() => setOn(on.map((x, j) => (j === i ? 1 - x : x)))} className={button}>
              <span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-sm" style={{ background: COLOURS[i] }} />
              {name}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-3 max-h-56 overflow-y-auto rounded bg-fd-muted p-3 font-mono text-xs leading-5 whitespace-pre-wrap" tabIndex={0} aria-label="The prompt">
        <p className="m-0">{data.task}</p>
        {data.parts.map((text, i) =>
          on[i] ? (
            <p key={PARTS[i]} className="m-0 mt-3 border-l-4 pl-2" style={{ borderColor: COLOURS[i] }}>
              {text}
            </p>
          ) : null,
        )}
        <p className="m-0 mt-3 text-fd-muted-foreground">Message: ...</p>
      </div>
      <div role="status" data-testid="prompt-parts" className="mt-4 tabular-nums">
        <p className="m-0 text-lg font-semibold">{run.right} of 40 messages completely right</p>
        <div className="mt-2 h-4 overflow-hidden rounded bg-fd-muted">
          <div className="h-full bg-green-700" style={{ width: `${(100 * run.right) / 40}%` }} />
        </div>
        <p className="m-0 mt-1">
          {run.readable} answers could be read by the program. The prompt has {run.tokens} tokens, without the message.
        </p>
      </div>
      <div className="mt-4 border-t border-fd-border pt-3">
        <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Message">
          <span className="mr-1">Look at message</span>
          {data.messages.map((m, i) => (
            <button key={m} type="button" aria-pressed={i === message} onClick={() => setMessage(i)} className={button}>
              {i + 1}
            </button>
          ))}
        </div>
        <p className="m-0 mt-2">{data.messages[message]}</p>
        <p className="m-0 mt-2">
          <span className="font-medium">Model:</span> <span className="whitespace-pre-wrap font-mono text-xs">{run.answers[message]}</span>
        </p>
        <p className="m-0 mt-1">
          <span className="font-medium">Wanted:</span> <span className="font-mono text-xs">{data.facts[message]}</span>{' '}
          <span className={run.ok[message] ? 'font-semibold text-green-700 dark:text-green-400' : 'font-semibold text-red-700 dark:text-red-400'}>{run.ok[message] ? 'right' : 'wrong'}</span>
        </p>
      </div>
      <p className="m-0 mt-3 text-xs text-fd-muted-foreground">Recorded answers of Qwen2.5-1.5B-Instruct, a small model, at temperature 0. A large model makes fewer mistakes, but usually profits from the same parts.</p>
    </figure>
  );
}
