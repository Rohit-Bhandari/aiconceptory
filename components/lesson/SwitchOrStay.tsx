'use client';

import { useState } from 'react';
import { CONTEXTS, FACTORS, STEPS, change, helper, stay } from '@/lib/switchorstay';

function Choice({ label, values, value, show, onChange }: { label: string; values: number[]; value: number; show: (n: number) => string; onChange: (n: number) => void }) {
  return (
    <div className="mt-3">
      <p className="m-0 text-xs">{label}</p>
      <div className="mt-1 flex flex-wrap gap-1" role="group" aria-label={label}>
        {values.map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={v === value}
            onClick={() => onChange(v)}
            className="rounded border border-fd-border px-2 py-0.5 text-xs tabular-nums hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold"
          >
            {show(v)}
          </button>
        ))}
      </div>
    </div>
  );
}

export function SwitchOrStay() {
  const [context, setContext] = useState(100_000);
  const [n, setN] = useState(2);
  const [factor, setFactor] = useState(1);
  const rows = [
    { id: 'stay', label: 'Stay with the large model', cents: stay(context, n) },
    { id: 'change', label: 'Switch to the small model', cents: change(context, n, factor) },
    { id: 'helper', label: 'Large model sends a small helper', cents: helper(context, n, factor) },
  ];
  const best = rows.reduce((a, b) => (b.cents < a.cents ? b : a));
  const max = Math.max(...rows.map((r) => r.cents));
  const text = {
    stay: 'Stay. The small model would have to read the whole text again, and there are too few steps left to earn this back.',
    change: 'Switching pays off. The first step is expensive, but every later one is cheap.',
    helper: 'The helper wins. It starts with a short note, and does not have to read the long text at all.',
  }[best.id];

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0 font-medium">In the middle of a run, the rest looks easy. Do you switch to a model that costs a fifth?</p>
      <Choice label="Text so far (tokens)" values={CONTEXTS} value={context} show={(v) => v.toLocaleString('en-GB')} onChange={setContext} />
      <Choice label="Steps that the large model would still need" values={STEPS} value={n} show={String} onChange={setN} />
      <Choice label="The small model needs" values={FACTORS} value={factor} show={(v) => (v === 1 ? 'as many steps' : `${v} times as many`)} onChange={setFactor} />
      <ul className="m-0 mt-4 list-none space-y-2 p-0 text-xs">
        {rows.map((r) => (
          <li key={r.id}>
            <span className="flex justify-between gap-3">
              <span className={r === best ? 'font-semibold' : ''}>{r.label}</span>
              <span data-testid={r.id} className={`tabular-nums ${r === best ? 'font-semibold' : ''}`}>{r.cents.toFixed(1)} cents</span>
            </span>
            <span className="mt-0.5 block h-1.5 rounded bg-fd-muted">
              <span className={`block h-1.5 rounded ${r === best ? 'bg-green-700 dark:bg-green-400' : 'bg-fd-muted-foreground'}`} style={{ width: `${(r.cents / max) * 100}%` }} />
            </span>
          </li>
        ))}
      </ul>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">{text}</p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">
        Per million tokens, in euros. Large: 6.25 for new text, 0.50 from the cache, 25 for writing. Small: a fifth of each. 1,300 new tokens per step. Whether the result is equally good is another question.
      </p>
    </figure>
  );
}
