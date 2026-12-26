'use client';

import { useState } from 'react';
import { WINDOW, fill, type Strategy } from '@/lib/contextbudget';

const button = 'rounded border border-fd-border px-2 py-0.5 text-xs hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';
const STEPS = 60;
const TOOLS = [
  { v: 550, name: 'All 58 tools: 55,000' },
  { v: 50, name: 'Load when needed: 5,000' },
];
const RESULTS = [
  { v: 100, name: 'Long: 10,000' },
  { v: 20, name: 'Cut: 2,000' },
];
const STRATEGIES: { v: Strategy; name: string }[] = [
  { v: 'keep', name: 'Keep everything' },
  { v: 'clear', name: 'Clear results after 10 steps' },
  { v: 'compact', name: 'Summarise at 80%' },
];

function Choice<T extends string | number>({ label, options, value, set }: { label: string; options: { v: T; name: string }[]; value: T; set: (v: T) => void }) {
  return (
    <div className="mt-2 flex flex-wrap items-center gap-1" role="group" aria-label={label}>
      <span className="mr-1 text-xs text-fd-muted-foreground">{label}:</span>
      {options.map((o) => (
        <button key={o.v} type="button" className={button} aria-pressed={o.v === value} onClick={() => set(o.v)}>
          {o.name}
        </button>
      ))}
    </div>
  );
}

export function ContextBudget() {
  const [tools, setTools] = useState(550);
  const [result, setResult] = useState(100);
  const [strategy, setStrategy] = useState<Strategy>('keep');
  const r = fill(tools, result, STEPS, strategy);

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0 font-medium">An agent has a window of 200,000 tokens and a task of {STEPS} steps. Does it get through?</p>
      <Choice label="Tool descriptions" options={TOOLS} value={tools} set={setTools} />
      <Choice label="Each result" options={RESULTS} value={result} set={setResult} />
      <Choice label="Old steps" options={STRATEGIES} value={strategy} set={setStrategy} />
      <div className="relative mt-4 flex h-24 items-end gap-px border-b border-fd-border" aria-hidden>
        {Array.from({ length: STEPS }, (_, i) => (
          <span key={i} className={`flex-1 ${i < r.used.length ? 'bg-fd-foreground/60' : r.fullAt === i + 1 ? 'bg-red-600 dark:bg-red-400' : ''}`} style={{ height: i < r.used.length ? `${(r.used[i] / WINDOW) * 100}%` : r.fullAt === i + 1 ? '100%' : 0 }} />
        ))}
      </div>
      <p className="m-0 mt-1 text-xs text-fd-muted-foreground">Each bar is one step. Full height is the whole window.</p>
      <div role="status" data-testid="context-budget" className="mt-3 rounded bg-fd-muted p-3 font-medium">
        {r.fullAt ? `Full at step ${r.fullAt}. The task fails.` : `All ${STEPS} steps are done.`} Tokens read: {(r.read / 10000).toFixed(1)} million.
        {r.compactions > 0 && ` Summaries: ${r.compactions}. Each one can lose something.`}
      </div>
    </figure>
  );
}
