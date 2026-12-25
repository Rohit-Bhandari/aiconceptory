'use client';

import { useState } from 'react';
import data from '@/lib/data/quantised.json';

const BITS = [8, 4, 3, 2];
export const METHODS = ['one scale per matrix', 'one scale per row', 'one scale per 32 weights', 'GPTQ', 'AWQ'];
const [REAL, ROUND] = ['#9ca3af', '#ea580c'];
const W = 320;
const H = 130;
const TOP = 0.55;

export function QuantLab() {
  const [bits, setBits] = useState(4);
  const [method, setMethod] = useState(METHODS[0]);
  const find = (b: number, m: string) => data.runs.find((r) => r.bits === b && r.method === m);
  const run = find(bits, method) ?? find(bits, METHODS[2])!;
  const x = (i: number) => 8 + (i * (W - 16)) / 31;
  const y = (v: number) => H / 2 - (Math.max(-TOP, Math.min(TOP, v)) / TOP) * (H / 2 - 8);
  const steps = new Set(run.values).size;
  const verdict = run.loss < data.full + 0.03 ? 'Practically unchanged' : run.loss < data.full + 0.12 ? 'A small loss' : run.loss < 4.5 ? 'Clearly worse' : 'Broken';
  const button = 'rounded border border-fd-border px-2 py-0.5 tabular-nums hover:bg-fd-accent disabled:opacity-40 aria-pressed:border-fd-foreground aria-pressed:font-semibold';

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Bits">
        <span className="mr-1">Bits per weight:</span>
        {BITS.map((b) => (
          <button
            key={b}
            type="button"
            aria-pressed={b === bits}
            onClick={() => {
              setBits(b);
              if (!find(b, method)) setMethod(METHODS[2]);
            }}
            className={button}
          >
            {b}
          </button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1" role="group" aria-label="Method">
        <span className="mr-1">Method:</span>
        {METHODS.map((m) => (
          <button key={m} type="button" disabled={!find(bits, m)} aria-pressed={m === run.method} onClick={() => setMethod(m)} className={button}>
            {m}
          </button>
        ))}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-4 w-full" role="img" aria-label="32 weights before and after rounding">
        <line x1={0} x2={W} y1={H / 2} y2={H / 2} stroke="currentColor" strokeOpacity={0.2} />
        {data.weights.map((v, i) => (
          <g key={i}>
            <line x1={x(i)} x2={x(i)} y1={y(v)} y2={y(run.values[i])} stroke={ROUND} strokeOpacity={0.5} strokeWidth={1.5} />
            <circle cx={x(i)} cy={y(v)} r={3} fill={REAL} />
            <circle cx={x(i)} cy={y(run.values[i])} r={2.4} fill={ROUND} />
          </g>
        ))}
      </svg>
      <p className="m-0 mt-1 flex flex-wrap gap-x-4 gap-y-1">
        <span>
          <span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full" style={{ background: REAL }} />
          32 real weights
        </span>
        <span>
          <span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full" style={{ background: ROUND }} />
          after rounding ({steps} different values)
        </span>
      </p>
      <div role="status" data-testid="quant-lab" className="mt-4 tabular-nums">
        <p className="m-0 text-lg font-semibold">{verdict}</p>
        <p className="m-0 mt-1">
          The loss of the whole model is {run.loss.toFixed(2)}, against {data.full.toFixed(2)} before. At {run.same}% of the places, it still prefers the same next word.
        </p>
      </div>
      <p className="m-0 mt-3 text-xs text-fd-muted-foreground">
        SmolLM2-135M with all 210 linear layers rounded, tested on a novel. With 8 bits, GPTQ and AWQ are not needed. Larger models usually lose less.
      </p>
    </figure>
  );
}
