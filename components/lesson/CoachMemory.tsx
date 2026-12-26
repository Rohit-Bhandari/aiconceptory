'use client';

import { useState } from 'react';
import { MEMORIES, QUESTIONS, contents, recall, type MemoryId } from '@/lib/coachmemory';

const button = 'rounded border border-fd-border px-2 py-0.5 text-xs hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';

export function CoachMemory() {
  const [id, setId] = useState<MemoryId>('last');
  const answers = QUESTIONS.map((q) => ({ ...q, said: recall(id, q) }));
  const right = answers.filter((a) => a.said === a.answer).length;
  const wrong = answers.filter((a) => a.said !== a.answer && a.said !== '?').length;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0 font-medium">Nora talks to her running coach for five weeks. What does the coach still know?</p>
      <div className="mt-2 flex flex-wrap gap-1" role="group" aria-label="Kind of memory">
        {MEMORIES.map((m) => (
          <button key={m.id} type="button" className={button} aria-pressed={m.id === id} onClick={() => setId(m.id)}>
            {m.name}
          </button>
        ))}
      </div>
      <p className="m-0 mt-3">In the memory:</p>
      <ul className="m-0 mt-1 list-none space-y-0.5 rounded border border-fd-border p-3 font-mono text-xs">
        {contents(id).map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      <ul className="m-0 mt-3 list-none space-y-1 p-0">
        {answers.map((a) => (
          <li key={a.text} className="flex flex-wrap justify-between gap-x-3">
            <span>{a.text}</span>
            <span>
              <strong>{a.said === '?' ? 'not known' : a.said}</strong> {a.said === a.answer ? '✓' : a.said === '?' ? '–' : `✗ (${a.answer})`}
            </span>
          </li>
        ))}
      </ul>
      <div role="status" data-testid="coach-memory" className="mt-3 rounded bg-fd-muted p-3 font-medium">
        {right} of 5 right.{' '}
        {wrong > 0 ? `${wrong} wrong, and said with confidence.` : right === 5 ? 'It knows what is true now, and what was true before.' : 'The rest is forgotten.'}
      </div>
    </figure>
  );
}
