'use client';

import { useState } from 'react';
import { JUDGED, trueRate } from '@/lib/truerate';

const LABELS = [50, 100, 300] as const;

function Slider({ label, id, min, value, onChange }: { label: string; id: string; min: number; value: number; onChange: (v: number) => void }) {
  return (
    <label className="block">
      <span className="flex justify-between gap-2">
        <span>{label}</span>
        <span className="font-semibold tabular-nums">{value}%</span>
      </span>
      <input type="range" aria-label={id} min={min} max={100} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full" />
    </label>
  );
}

export function TrueRate() {
  const [said, setSaid] = useState(80);
  const [good, setGood] = useState(95);
  const [bad, setBad] = useState(60);
  const [labels, setLabels] = useState<(typeof LABELS)[number]>(100);
  const r = trueRate(said / 100, { good: good / 100, bad: bad / 100, labels });
  const pct = (x: number) => `${Math.round(x * 100)}%`;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0 font-medium">The judge says a number. What is the real one?</p>
      <div className="mt-3 space-y-2 text-xs">
        <Slider label={`Judge says “good” (of ${JUDGED.toLocaleString('en-GB')} answers)`} id="said" min={0} value={said} onChange={setSaid} />
        <Slider label="Good answers that it lets through" id="good" min={50} value={good} onChange={setGood} />
        <Slider label="Bad answers that it catches" id="bad" min={0} value={bad} onChange={setBad} />
        <fieldset className="m-0 border-0 p-0">
          <legend className="p-0 text-fd-muted-foreground">You know these two from people who checked, of each kind:</legend>
          <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
            {LABELS.map((n) => (
              <label key={n} className="flex items-center gap-1.5">
                <input type="radio" name="true-labels" checked={n === labels} onChange={() => setLabels(n)} />
                {n} answers
              </label>
            ))}
          </div>
        </fieldset>
      </div>
      {r && (
        <div className="relative mt-5 h-3 rounded bg-fd-muted" aria-hidden="true">
          <span className="absolute h-3 rounded bg-green-700/40 dark:bg-green-400/40" style={{ left: pct(r.low), width: `${(r.high - r.low) * 100}%` }} />
          <span className="absolute -top-1 h-5 w-1 rounded bg-green-700 dark:bg-green-400" style={{ left: `calc(${r.rate * 100}% - 2px)` }} />
          <span className="absolute -top-1 h-5 w-0.5 bg-fd-foreground" style={{ left: `calc(${said}% - 1px)` }} />
        </div>
      )}
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        {!r
          ? 'This judge is no better than throwing a coin. No calculation can rescue its number.'
          : !r.possible
            ? 'These three numbers cannot all be right together. Probably the checked answers were different from those in daily use.'
            : `Really good: about ${pct(r.rate)}, somewhere between ${pct(r.low)} and ${pct(r.high)}. If the judge’s number rises by 5 points, the real one has risen by about ${(5 / r.power).toFixed(0)}.`}
      </p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">Black line: what the judge says. Green: the corrected value and its range (95%).</p>
    </figure>
  );
}
