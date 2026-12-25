'use client';

import { useState } from 'react';
import data from '@/lib/data/next-token.json';

const TEMPERATURES = [0.5, 1, 1.5, 2];
export const RULES = [
  { id: 'none', label: 'no limit' },
  { id: 'top-k', label: 'top-k = 40' },
  { id: 'top-p', label: 'top-p = 0.9' },
  { id: 'min-p', label: 'min-p = 0.1' },
] as const;

interface Combo {
  p: number[];
  kept: number;
  draws: string[];
}
const word = (t: string) => (t.trim() === '' ? '␣' : t.trim());
const percent = (p: number) => (p === 0 ? '0%' : p < 0.001 ? '<0.1%' : `${(100 * p).toFixed(p < 0.1 ? 1 : 0)}%`);

export function NextToken() {
  const [start, setStart] = useState(1);
  const [t, setT] = useState(1);
  const [rule, setRule] = useState<(typeof RULES)[number]['id']>('none');
  const { p, kept, draws } = (data.combos as Record<string, Combo>)[`${start}|${t}|${rule}`];
  const rest = Math.max(0, 1 - p.reduce((a, b) => a + b, 0));
  const button = 'rounded border border-fd-border px-2 py-0.5 tabular-nums hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Beginning">
        {data.starts.map((x, i) => (
          <button key={x.text} type="button" aria-pressed={i === start} onClick={() => setStart(i)} className={button}>
            {x.text} …
          </button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1" role="group" aria-label="Temperature">
        <span className="mr-1">Temperature:</span>
        {TEMPERATURES.map((x) => (
          <button key={x} type="button" aria-pressed={x === t} onClick={() => setT(x)} className={button}>
            {x}
          </button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1" role="group" aria-label="Limit">
        <span className="mr-1">Keep:</span>
        {RULES.map((x) => (
          <button key={x.id} type="button" aria-pressed={x.id === rule} onClick={() => setRule(x.id)} className={button}>
            {x.label}
          </button>
        ))}
      </div>
      <ul className="m-0 mt-4 list-none space-y-1 p-0" aria-label="Probabilities">
        {[...data.starts[start].tokens.map((x, i) => [word(x), p[i]] as const), ['all others', rest] as const].map(([name, v], i) => (
          <li key={i} className="flex items-center gap-2 tabular-nums">
            <span className={`w-20 shrink-0 truncate ${i === 8 ? 'text-fd-muted-foreground' : ''}`}>{name}</span>
            <span className="h-3 flex-1 rounded bg-fd-muted" aria-hidden="true">
              <span className="block h-full rounded" style={{ width: `${100 * v}%`, background: i === 8 ? '#9ca3af' : '#2563eb' }} />
            </span>
            <span className="w-12 shrink-0 text-right">{percent(v < 1e-4 ? 0 : v)}</span>
          </li>
        ))}
      </ul>
      <div role="status" data-testid="next-token" className="mt-4 tabular-nums">
        <p className="m-0 text-lg font-semibold">
          {kept.toLocaleString('en-US')} {kept === 1 ? 'token' : 'tokens'} can be drawn
        </p>
        <p className="m-0 mt-1">Ten draws:</p>
        <p className="m-0 mt-1 flex flex-wrap gap-1">
          {draws.map((d, i) => (
            <span key={i} className="rounded bg-fd-muted px-1.5 py-0.5">
              {word(d)}
            </span>
          ))}
        </p>
      </div>
      <p className="m-0 mt-3 text-xs text-fd-muted-foreground">Real probabilities and draws from SmolLM2-135M, which knows 49,152 tokens. A token can be a part of a word.</p>
    </figure>
  );
}
