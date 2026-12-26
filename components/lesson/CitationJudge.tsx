'use client';

import { useState } from 'react';
import { ANSWER, PASSAGES, QUESTION, score } from '@/lib/citation-judge';

const button = 'rounded border border-fd-border px-2 py-0.5 text-xs hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';
const TOTAL = ANSWER.flatMap((s) => s.citations).length;
const s = score(ANSWER);

export function CitationJudge() {
  const [choice, setChoice] = useState<Record<string, boolean>>({});
  const made = Object.keys(choice).length;
  const right = ANSWER.flatMap((st, i) => st.citations.map((c, j) => choice[`${i}-${j}`] === c.supports)).filter(Boolean).length;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0">
        Question: <strong>“{QUESTION}”</strong>
      </p>
      <p className="m-0 mt-3 font-medium">The passages</p>
      <ol className="m-0 mt-1 list-none space-y-1 rounded bg-fd-muted p-3 text-xs leading-5">
        {PASSAGES.map((p, i) => (
          <li key={p} className="m-0">
            <strong>[{i + 1}]</strong> {p}
          </li>
        ))}
      </ol>
      <p className="m-0 mt-3 font-medium">The answer. Does each citation support its sentence?</p>
      <ol className="m-0 mt-1 list-none space-y-2 p-0">
        {ANSWER.map((st, i) => (
          <li key={st.text} className="m-0 rounded border border-fd-border p-2">
            <p className="m-0">
              {st.text} {st.citations.map((c) => `[${c.passage}]`).join('')}
            </p>
            {st.citations.length === 0 && <p className="m-0 mt-1 text-xs text-fd-muted-foreground">No citation. Nothing supports this sentence.</p>}
            {st.citations.map((c, j) => {
              const id = `${i}-${j}`;
              const picked = choice[id];
              return (
                <div key={id} className="mt-1 flex flex-wrap items-center gap-1" role="group" aria-label={`Citation ${c.passage} for sentence ${i + 1}`}>
                  <span className="w-8 text-xs text-fd-muted-foreground">[{c.passage}]</span>
                  {[true, false].map((v) => (
                    <button key={String(v)} type="button" className={button} aria-pressed={picked === v} onClick={() => setChoice({ ...choice, [id]: v })}>
                      {v ? 'supports it' : 'does not'}
                    </button>
                  ))}
                  {picked !== undefined && (
                    <span className="w-full text-xs sm:w-auto sm:pl-2">
                      <strong style={{ color: picked === c.supports ? '#15803d' : '#dc2626' }}>{picked === c.supports ? 'Right.' : 'Look again.'}</strong> {c.why}
                    </span>
                  )}
                </div>
              );
            })}
          </li>
        ))}
      </ol>
      <div role="status" data-testid="citation-judge" className="mt-3">
        {made < TOTAL ? (
          <p className="m-0 text-fd-muted-foreground">
            {made} of {TOTAL} citations judged.
          </p>
        ) : (
          <>
            <p className="m-0">
              You had {right} of {TOTAL} right. The two numbers for this answer:
            </p>
            <p className="m-0 mt-1">
              <strong>Citation recall {Math.round(100 * s.recall)}%:</strong> {s.supported} of {s.statements} sentences are supported.
            </p>
            <p className="m-0">
              <strong>Citation precision {Math.round(100 * s.precision)}%:</strong> {s.useful} of {s.citations} citations support their sentence.
            </p>
          </>
        )}
      </div>
    </figure>
  );
}
