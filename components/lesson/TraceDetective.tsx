'use client';

import { useState } from 'react';
import { STATIONS, TRACES, firstLost, type Station } from '@/lib/trace-detective';

const button =
  'rounded border border-fd-border px-2 py-0.5 text-xs hover:bg-fd-accent disabled:opacity-40 aria-pressed:border-fd-foreground aria-pressed:font-semibold';

export function TraceDetective() {
  const [at, setAt] = useState(0);
  const [open, setOpen] = useState(1);
  const [picked, setPicked] = useState<Record<number, Station>>({});
  const t = TRACES[at];
  const guilty = firstLost(t);
  const choice = picked[at];
  const solved = TRACES.filter((x, i) => picked[i] === firstLost(x)).length;
  const data = STATIONS.filter((s) => s.id !== 'answer');

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <div className="flex flex-wrap gap-1" role="group" aria-label="Case">
        {TRACES.map((x, i) => (
          <button
            key={x.name}
            type="button"
            className={button}
            aria-pressed={i === at}
            onClick={() => {
              setAt(i);
              setOpen(1);
            }}
          >
            {x.name}
          </button>
        ))}
      </div>
      <p className="m-0 mt-3">
        <strong>Question:</strong> {t.question}
        <br />
        <strong>Answer:</strong> {t.answer}
      </p>
      <p className="m-0 mt-2 rounded border border-fd-border p-2">
        <strong>The right sentence:</strong> {t.sentence}
      </p>
      <ol className="m-0 mt-3 list-none space-y-1 p-0">
        {data.slice(0, open).map((s, i) => (
          <li key={s.id} className="m-0 rounded bg-fd-muted p-2 text-xs leading-5">
            <strong>
              {i + 1}. {s.label}
            </strong>
            <br />
            {t.passed[s.id as Exclude<Station, 'answer'>]}
          </li>
        ))}
      </ol>
      <button type="button" className={`${button} mt-2`} disabled={open >= data.length} onClick={() => setOpen(open + 1)}>
        Open the next station
      </button>
      <p className="m-0 mt-3 font-medium">Where is the sentence lost first?</p>
      <div className="mt-1 flex flex-wrap gap-1" role="group" aria-label="Lost at">
        {STATIONS.map((s) => (
          <button key={s.id} type="button" className={button} aria-pressed={choice === s.id} onClick={() => setPicked({ ...picked, [at]: s.id })}>
            {s.label}
          </button>
        ))}
      </div>
      <div role="status" data-testid="trace-detective" className="mt-3">
        {choice && (
          <p className="m-0">
            <strong className={choice === guilty ? 'text-green-700 dark:text-green-400' : 'text-red-600 dark:text-red-400'}>
              {choice === guilty ? 'Right.' : 'Not here. Read the stations again.'}
            </strong>{' '}
            {choice === guilty && t.repair}
          </p>
        )}
        <p className="m-0 mt-1 text-xs text-fd-muted-foreground">
          {solved} of {TRACES.length} cases solved.
        </p>
      </div>
    </figure>
  );
}
