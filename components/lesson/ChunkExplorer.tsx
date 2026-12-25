'use client';

import { useState } from 'react';
import { fixedChunks, headingChunks, holds, sentenceChunks, words } from '@/lib/chunker';
import { QUESTIONS, TEXT } from '@/lib/data/chunk-text';

const WAYS = [
  { name: 'fixed size', cut: (n: number) => fixedChunks(TEXT, n) },
  { name: 'fixed, with overlap', cut: (n: number) => fixedChunks(TEXT, n, Math.floor(n / 4)) },
  { name: 'sentences', cut: (n: number) => sentenceChunks(TEXT, n) },
  { name: 'headings', cut: (n: number) => headingChunks(TEXT, n) },
];

export function ChunkExplorer() {
  const [way, setWay] = useState(0);
  const [size, setSize] = useState(20);
  const [question, setQuestion] = useState(0);
  const chunks = WAYS[way].cut(size);
  const good = QUESTIONS.map((q) => chunks.some((c) => holds(c, q.needs)));
  const { q, needs } = QUESTIONS[question];
  const average = Math.round(chunks.reduce((a, c) => a + words(`${c.heading.replace('>', '')} ${c.text}`).length, 0) / chunks.length);
  const button = 'rounded border border-fd-border px-2 py-0.5 text-left hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0">How to cut</p>
      <div className="mt-1 flex flex-wrap gap-1" role="group" aria-label="How to cut">
        {WAYS.map((w, i) => (
          <button key={w.name} type="button" aria-pressed={i === way} onClick={() => setWay(i)} className={button}>
            {w.name}
          </button>
        ))}
      </div>
      <label className="mt-3 block tabular-nums">
        At most {size} words per chunk
        <input type="range" min={8} max={80} step={4} value={size} onChange={(e) => setSize(Number(e.target.value))} className="mt-1 block w-full" />
      </label>
      <p className="m-0 mt-3">Question</p>
      <div className="mt-1 flex flex-col items-start gap-1" role="group" aria-label="Question">
        {QUESTIONS.map((x, i) => (
          <button key={x.q} type="button" aria-pressed={i === question} onClick={() => setQuestion(i)} className={button}>
            <span className={good[i] ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}>{good[i] ? '✓' : '✗'}</span> {x.q}
          </button>
        ))}
      </div>
      <ol className="m-0 mt-4 max-h-96 list-none space-y-1 overflow-y-auto p-0" tabIndex={0} aria-label="Chunks">
        {chunks.map((c, i) => {
          const all = holds(c, needs);
          return (
            <li key={i} className={`rounded border-l-4 bg-fd-muted px-2 py-1 leading-5 ${all ? 'border-green-700' : 'border-fd-border'}`}>
              {c.heading && <span className="block text-xs font-medium">{c.heading}</span>}
              <span className="text-xs">{c.text}</span>
              {all && <span className="block text-xs font-medium text-green-700 dark:text-green-400">everything for the answer is here</span>}
            </li>
          );
        })}
      </ol>
      <div role="status" data-testid="chunk-explorer" className="mt-3">
        <p className="m-0 font-semibold tabular-nums">
          {good.filter(Boolean).length} of {QUESTIONS.length} questions can be answered from one chunk
        </p>
        <p className="m-0 mt-1 tabular-nums">
          {chunks.length} chunks, {average} words on average.{' '}
          {good[question] ? 'The marked chunk contains everything for this question.' : `No chunk contains everything for: ${q} Either a sentence is cut or in another chunk, or the chunk does not say whether it is about bicycles or boats.`}
        </p>
      </div>
    </figure>
  );
}
