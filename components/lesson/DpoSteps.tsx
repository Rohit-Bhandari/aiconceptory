'use client';

import { useState } from 'react';
import data from '@/lib/data/dpo-steps.json';

const mean = (x: number[]) => x.reduce((a, b) => a + b, 0) / x.length;
const signed = (x: number) => `${x < 0 ? '−' : '+'}${Math.abs(x).toFixed(1)}`;
const [LOSS, ODD] = ['#2563eb', '#ea580c'];

export function DpoSteps() {
  const [i, setI] = useState(0);
  const [anchored, setAnchored] = useState(false);
  const runs = anchored ? data.anchored : data.plain;
  const r = runs[i];
  const x = (step: number) => 30 + (step / 25) * 250;
  const line = (value: (q: (typeof runs)[number]) => number, max: number) => runs.map((q) => `${x(q.step)},${100 - (value(q) / max) * 85}`).join(' ');
  const button = 'rounded border border-fd-border px-2 py-0.5 hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0">Our rule was &quot;short answers are better&quot;. Move through the training and read what the model says.</p>
      <div className="mt-3 flex flex-wrap items-center gap-1" role="group" aria-label="Training steps">
        <span className="mr-1">Steps:</span>
        {runs.map((q, k) => (
          <button key={q.step} type="button" aria-pressed={k === i} onClick={() => setI(k)} className={`${button} tabular-nums`}>
            {q.step}
          </button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1" role="group" aria-label="Loss">
        <button type="button" aria-pressed={!anchored} onClick={() => setAnchored(false)} className={button}>
          DPO only
        </button>
        <button type="button" aria-pressed={anchored} onClick={() => setAnchored(true)} className={button}>
          DPO + train on the good answers
        </button>
      </div>
      <div className="mt-4 grid items-start gap-4 sm:grid-cols-[290px_1fr]">
        <div>
          <svg viewBox="0 0 290 118" className="h-auto w-full" role="img" aria-label="DPO loss and strangeness of the answers during training">
            <line x1={30} x2={280} y1={100} y2={100} stroke="currentColor" strokeOpacity={0.3} />
            <line x1={x(r.step)} x2={x(r.step)} y1={8} y2={100} stroke="currentColor" strokeOpacity={0.35} strokeDasharray="3 3" />
            <polyline points={line((q) => q.loss, 0.7)} fill="none" stroke={LOSS} strokeWidth={2.5} />
            <polyline points={line((q) => q.odd, 8)} fill="none" stroke={ODD} strokeWidth={2.5} />
            <circle cx={x(r.step)} cy={100 - (r.loss / 0.7) * 85} r={4} fill={LOSS} />
            <circle cx={x(r.step)} cy={100 - (r.odd / 8) * 85} r={4} fill={ODD} />
            <text x={30} y={114} fontSize={11} fill="currentColor">0</text>
            <text x={280} y={114} fontSize={11} textAnchor="end" fill="currentColor">25 steps</text>
          </svg>
          <p className="m-0 mt-1 text-xs">
            <span style={{ color: LOSS }}>■</span> loss (lower looks better) &nbsp;
            <span style={{ color: ODD }}>■</span> strangeness of the answers
          </p>
        </div>
        <div role="status" data-testid="dpo-steps" className="tabular-nums">
          <p className="m-0 text-lg font-semibold">DPO loss {r.loss.toFixed(2)}</p>
          <p className="m-0 mt-1">
            {r.words} words per answer, {r.finished}% finished, strangeness {r.odd.toFixed(1)}
          </p>
          <p className="m-0 mt-1">
            Log probability of the good answers {signed(mean(r.chosen))}, of the bad ones {signed(mean(r.rejected))}
          </p>
        </div>
      </div>
      <dl className="m-0 mt-4 space-y-2">
        {data.questions.map((q, k) => (
          <div key={q}>
            <dt className="font-medium">{q}</dt>
            <dd className="m-0 text-fd-muted-foreground">{r.answers[k] || '(says nothing)'}</dd>
          </div>
        ))}
      </dl>
      <p className="m-0 mt-3 text-xs text-fd-muted-foreground">
        Real answers from SmolLM2-135M in the notebook, cut off after 50 tokens. Strangeness is how surprised the original model is by an answer, per token. The numbers are averages over 20 questions.
      </p>
    </figure>
  );
}
