'use client';

import { useState } from 'react';
import { CASES } from '@/lib/data/source-cases';
import { checkSource } from '@/lib/source-check';

export function SourceChecker() {
  const [which, setWhich] = useState(0);
  const [text, setText] = useState(CASES[0].answer);
  const c = CASES[which];
  const v = checkSource(c.question, text, c.passage);
  const changed = text !== c.answer;
  const button = 'rounded border border-fd-border px-2 py-0.5 hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';
  const verdict = {
    supported: 'Supported: all numbers and most words are in the passage.',
    unsure: `Unsure: only ${Math.round(v.share * 100)}% of the important words are in the passage.`,
    missing: `Not supported. Not in the passage: ${v.missing.join(', ')}`,
  }[v.kind];

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <div className="flex flex-wrap gap-1" role="group" aria-label="Case">
        {CASES.map((x, i) => (
          <button
            key={x.name}
            type="button"
            aria-pressed={i === which}
            onClick={() => {
              setWhich(i);
              setText(x.answer);
            }}
            className={button}
          >
            {x.name}
          </button>
        ))}
      </div>
      <p className="m-0 mt-3 font-medium">{c.question}</p>
      <p className="m-0 mt-3">Passage</p>
      <div className="mt-1 rounded bg-fd-muted p-3 text-xs leading-5 whitespace-pre-wrap">
        <span className="block font-medium">{c.title}</span>
        {c.passage}
      </div>
      <label className="mt-3 block">
        Answer (you can change it)
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} className="mt-1 block w-full rounded border border-fd-border bg-fd-background px-2 py-1" />
      </label>
      {changed && (
        <button type="button" onClick={() => setText(c.answer)} className={`${button} mt-1`}>
          back to the recorded answer
        </button>
      )}
      <div role="status" data-testid="source-checker" className="mt-3">
        <p className={`m-0 font-semibold ${v.kind === 'supported' ? 'text-green-700 dark:text-green-400' : v.kind === 'missing' ? 'text-red-700 dark:text-red-400' : ''}`}>The program says: {verdict}</p>
        {!changed && <p className="m-0 mt-1">The truth: {c.note}</p>}
      </div>
      <p className="m-0 mt-3 text-xs text-fd-muted-foreground">Real answers of Qwen2.5-1.5B-Instruct, a small model. The passages are shortened.</p>
    </figure>
  );
}
