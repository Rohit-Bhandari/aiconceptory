'use client';

import { useState } from 'react';
import { schedule } from '@/lib/batching';

export const WORKLOADS = [
  { name: 'very different', lengths: [3, 12, 5, 2, 8, 4, 10, 3, 6, 2] },
  { name: 'almost equal', lengths: [6, 5, 6, 6, 5, 6, 6, 5, 6, 4] },
];
const PLACES = 4;
const COLORS = ['#2563eb', '#ea580c', '#15803d', '#a21caf', '#0e7490', '#b91c1c', '#4d7c0f', '#6d28d9', '#b45309', '#be185d'];
const letter = (i: number) => String.fromCharCode(65 + i);

export function BatchGrid() {
  const [w, setW] = useState(0);
  const [continuous, setContinuous] = useState(false);
  const { lengths } = WORKLOADS[w];
  const { rows, steps, finished } = schedule(lengths, PLACES, continuous);
  const tokens = lengths.reduce((a, b) => a + b, 0);
  const longest = Math.max(...WORKLOADS.map((x) => schedule(x.lengths, PLACES, false).steps));
  const average = finished.reduce((a, b) => a + b, 0) / finished.length;
  const button = 'rounded border border-fd-border px-2 py-0.5 hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0">Ten requests (A to J) wait. Four can run at the same time. Each column is one step of the model.</p>
      <div className="mt-3 flex flex-wrap items-center gap-1" role="group" aria-label="Batches">
        <span className="mr-1">Batches:</span>
        {[false, true].map((c) => (
          <button key={String(c)} type="button" aria-pressed={c === continuous} onClick={() => setContinuous(c)} className={button}>
            {c ? 'continuous' : 'fixed groups'}
          </button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1" role="group" aria-label="Length of the answers">
        <span className="mr-1">Answers:</span>
        {WORKLOADS.map((x, i) => (
          <button key={x.name} type="button" aria-pressed={i === w} onClick={() => setW(i)} className={button}>
            {x.name} in length
          </button>
        ))}
      </div>
      <div className="mt-4 space-y-1" role="img" aria-label={`${steps} steps, ${continuous ? 'continuous' : 'fixed'} batches`}>
        {rows.map((row, p) => (
          <div key={p} className="flex gap-px">
            {Array.from({ length: longest }, (_, s) => {
              const r = row[s];
              const first = r !== null && r !== undefined && row[s - 1] !== r;
              return (
                <div
                  key={s}
                  className={`flex h-7 min-w-0 flex-1 items-center justify-center text-[10px] font-semibold text-white ${s >= steps ? '' : r === null ? 'border border-dashed border-fd-border' : 'rounded-[2px]'}`}
                  style={r !== null && r !== undefined ? { background: COLORS[r] } : undefined}
                >
                  {first ? letter(r) : ''}
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <div role="status" data-testid="batch-grid" className="mt-4 tabular-nums">
        <p className="m-0 text-lg font-semibold">{steps} steps for all ten answers</p>
        <p className="m-0 mt-1">
          {Math.round((100 * tokens) / (steps * PLACES))}% of the places are used. On average, an answer is finished after {average.toFixed(1)} steps.
        </p>
      </div>
      <p className="m-0 mt-3 text-xs text-fd-muted-foreground">Dashed places are paid for and do nothing. Reading the prompts is left out here.</p>
    </figure>
  );
}
