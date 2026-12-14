'use client';

import { useId, useState } from 'react';
import { sampleSizePerGroup } from '@/lib/stats';

const pill = (on: boolean) =>
  `rounded-md border px-3 py-1.5 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring ${
    on ? 'border-fd-foreground bg-fd-accent font-medium' : 'border-fd-foreground/25 hover:bg-fd-accent'
  }`;

const BASELINES = [0.01, 0.02, 0.05, 0.1, 0.2, 0.3];
const LIFTS = [0.02, 0.05, 0.1, 0.2, 0.3];
const num = (n: number) => n.toLocaleString('en-US');
const pct = (x: number) => `${Number((x * 100).toFixed(2))}%`;

export function SampleSizeExplorer() {
  const id = useId();
  const [baseline, setBaseline] = useState(0.1);
  const [lift, setLift] = useState(0.1);
  const [alpha, setAlpha] = useState(0.05);
  const [power, setPower] = useState(0.8);
  const [traffic, setTraffic] = useState(10000);

  const p2 = baseline * (1 + lift);
  const n = sampleSizePerGroup(baseline, p2, alpha, power);
  const days = Math.ceil((2 * n) / traffic);

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">
        How many users does an A/B test on a conversion rate need? Choose the current rate, the smallest relative lift worth
        detecting, and how strict you want to be.
      </p>

      <div className="mt-3 grid gap-3">
        <div role="group" aria-label="Current conversion rate" className="flex flex-wrap items-center gap-2">
          <span className="w-44 text-sm font-medium">Current conversion rate</span>
          {BASELINES.map((b) => (
            <button key={b} type="button" aria-pressed={b === baseline} className={pill(b === baseline)} onClick={() => setBaseline(b)}>
              {pct(b)}
            </button>
          ))}
        </div>
        <div role="group" aria-label="Smallest lift worth detecting" className="flex flex-wrap items-center gap-2">
          <span className="w-44 text-sm font-medium">Smallest lift worth detecting</span>
          {LIFTS.map((l) => (
            <button key={l} type="button" aria-pressed={l === lift} className={pill(l === lift)} onClick={() => setLift(l)}>
              +{Math.round(l * 100)}%
            </button>
          ))}
        </div>
        <div role="group" aria-label="Significance level" className="flex flex-wrap items-center gap-2">
          <span className="w-44 text-sm font-medium">False-positive rate α</span>
          {[0.1, 0.05, 0.01].map((a) => (
            <button key={a} type="button" aria-pressed={a === alpha} className={pill(a === alpha)} onClick={() => setAlpha(a)}>
              {a}
            </button>
          ))}
        </div>
        <div role="group" aria-label="Power" className="flex flex-wrap items-center gap-2">
          <span className="w-44 text-sm font-medium">Power (1 − β)</span>
          {[0.7, 0.8, 0.9].map((p) => (
            <button key={p} type="button" aria-pressed={p === power} className={pill(p === power)} onClick={() => setPower(p)}>
              {Math.round(p * 100)}%
            </button>
          ))}
        </div>
        <label htmlFor={`${id}-t`} className="text-sm font-medium">
          Users per day entering the test: <span className="font-mono tabular-nums">{num(traffic)}</span>
        </label>
        <input id={`${id}-t`} type="range" min={1000} max={100000} step={1000} value={traffic} onChange={(e) => setTraffic(Number(e.currentTarget.value))} className="w-full accent-fd-primary sm:max-w-md" />
      </div>

      <dl className="m-0 mt-4 grid gap-3 font-mono text-sm tabular-nums sm:grid-cols-3">
        <div>
          <dt className="font-sans text-xs text-fd-muted-foreground">Detect a change from</dt>
          <dd className="m-0">
            {pct(baseline)} → {pct(p2)}
          </dd>
        </div>
        <div>
          <dt className="font-sans text-xs text-fd-muted-foreground">Users needed in each group</dt>
          <dd className="m-0 text-base">
            <strong data-testid="n">{num(n)}</strong>
          </dd>
        </div>
        <div>
          <dt className="font-sans text-xs text-fd-muted-foreground">Days to collect both groups</dt>
          <dd className="m-0" data-testid="days">
            {num(days)}
          </dd>
        </div>
      </dl>

      <figcaption role="status" aria-live="polite" className="mt-3 text-sm">
        {days > 60
          ? 'Over two months: the effect is too small for this traffic. Test a bolder change, use a metric with less noise, or accept a larger detectable effect.'
          : 'Halve the lift and the users needed roughly quadruple, because noise shrinks only with the square root of the sample size.'}
      </figcaption>
    </figure>
  );
}
