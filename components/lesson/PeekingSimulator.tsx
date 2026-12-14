'use client';

import { useMemo, useState } from 'react';
import { simulatePeeking } from '@/lib/stats';

const LOOKS = [1, 2, 5, 10, 20];

const pill = (on: boolean) =>
  `rounded-md border px-3 py-1.5 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring ${
    on ? 'border-fd-foreground bg-fd-accent font-medium' : 'border-fd-foreground/25 hover:bg-fd-accent'
  }`;

const pct = (x: number) => `${(x * 100).toFixed(1)}%`;

export function PeekingSimulator() {
  const [looks, setLooks] = useState(10);
  const result = useMemo(() => simulatePeeking({ experiments: 2000, looks }), [looks]);

  const bar = (value: number, color: string, label: string, testId: string) => (
    <div>
      <div className="flex justify-between text-sm">
        <span>{label}</span>
        <span className="font-mono tabular-nums" data-testid={testId}>
          {pct(value)}
        </span>
      </div>
      <div className="mt-1 h-3 w-full rounded-sm bg-fd-muted">
        <div className="h-3 rounded-sm" style={{ width: `${Math.min(value / 0.3, 1) * 100}%`, background: color }} />
      </div>
    </div>
  );

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">
        2,000 simulated A/A tests: both groups get the <em>same</em> product, so every “significant” result is a false
        positive. One rule stops the test the first time any check shows p &lt; 0.05. The other looks only once, at the
        planned end.
      </p>

      <div role="group" aria-label="Number of checks" className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium">Times you check the results:</span>
        {LOOKS.map((l) => (
          <button key={l} type="button" aria-pressed={l === looks} className={pill(l === looks)} onClick={() => setLooks(l)}>
            {l}
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-3 sm:max-w-lg">
        {bar(result.peeking, 'var(--color-fd-primary)', 'Stop at the first p < 0.05', 'peeking')}
        {bar(result.once, 'var(--color-done)', 'Test once, at the planned end', 'once')}
        <p className="m-0 text-xs text-fd-muted-foreground">Bars run from 0% to 30%. The promised false-positive rate is 5%.</p>
      </div>

      <figcaption role="status" aria-live="polite" className="mt-3 text-sm">
        {looks === 1
          ? 'With a single check, both rules are the same, and about 5% of A/A tests come out significant, as promised.'
          : `Checking ${looks} times and stopping at the first win turns a promised 5% false-positive rate into about ${pct(result.peeking)}. Each look is another chance for noise to cross the line.`}
      </figcaption>
    </figure>
  );
}
