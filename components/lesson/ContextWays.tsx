'use client';

import { useState } from 'react';
import data from '@/lib/data/context-ways.json';

const LABELS = ['city', 'allergy', 'budget', 'hotel', 'people'];

export function ContextWays() {
  const [way, setWay] = useState(0);
  const w = data.ways[way];
  const most = Math.max(...data.ways.map((x) => x.tokens));
  const button = 'rounded border border-fd-border px-2 py-0.5 text-left hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0">What does the model get to see?</p>
      <div className="mt-1 flex flex-wrap gap-1" role="group" aria-label="Way to fill the context">
        {data.ways.map((x, i) => (
          <button key={x.name} type="button" aria-pressed={i === way} onClick={() => setWay(i)} className={button}>
            {i + 1}. {x.name}
          </button>
        ))}
      </div>
      <div className="mt-3 max-h-56 overflow-y-auto rounded bg-fd-muted p-3 font-mono text-xs leading-5 whitespace-pre-wrap" tabIndex={0} aria-label="Context of one conversation">
        {w.text}
      </div>
      <div role="status" data-testid="context-ways" className="mt-4 tabular-nums">
        <p className="m-0 text-lg font-semibold">
          {w.total} of 80 answers right, with {w.tokens} tokens
        </p>
        <div className="mt-2 flex items-center gap-2">
          <span className="w-14 shrink-0">right</span>
          <span className="h-3 grow overflow-hidden rounded bg-fd-muted">
            <span className="block h-full bg-green-700" style={{ width: `${(100 * w.total) / 80}%` }} />
          </span>
        </div>
        <div className="mt-1 flex items-center gap-2">
          <span className="w-14 shrink-0">tokens</span>
          <span className="h-3 grow overflow-hidden rounded bg-fd-muted">
            <span className="block h-full" style={{ width: `${(100 * w.tokens) / most}%`, background: '#ea580c' }} />
          </span>
        </div>
      </div>
      <p className="m-0 mt-4 border-t border-fd-border pt-3">For this one conversation, the model answers:</p>
      <ul className="m-0 mt-1 list-none space-y-1 p-0">
        {LABELS.map((label, i) => (
          <li key={label} className="flex flex-wrap gap-x-2">
            <span className="w-14 shrink-0 text-fd-muted-foreground">{label}</span>
            <span className={w.ok[i] ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}>
              {w.answers[i]} {w.ok[i] ? '(right)' : `(wrong, it is ${data.facts[i]})`}
            </span>
          </li>
        ))}
      </ul>
      <p className="m-0 mt-3 text-xs text-fd-muted-foreground">Recorded answers of Qwen2.5-1.5B-Instruct, a small model. 16 generated conversations with 31 exchanges and 5 questions each. Answers are limited to 12 tokens.</p>
    </figure>
  );
}
