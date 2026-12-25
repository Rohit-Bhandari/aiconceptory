'use client';

import { useState } from 'react';
import { advice, costs, fits, TOKENS_PER_PAGE, type Way } from '@/lib/context-or-search';

const PAGES = [3, 30, 300, 1500, 20_000];
const RATES = [1, 5, 60, 600];
const NEEDS = ['single facts', 'the whole document'];
const WAYS: { id: Way; name: string; color: string }[] = [
  { id: 'everything', name: 'Everything, each time', color: '#c2410c' },
  { id: 'kept', name: 'Everything, kept in the cache', color: '#7c3aed' },
  { id: 'search', name: 'Search', color: '#2563eb' },
];
const button = 'rounded border border-fd-border px-2 py-0.5 tabular-nums hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';

function money(x: number) {
  if (x < 100) return `$${x.toFixed(2)}`;
  return `$${Math.round(x).toLocaleString('en-US')}`;
}

export function ContextOrSearch() {
  const [p, setP] = useState(2);
  const [r, setR] = useState(2);
  const [n, setN] = useState(0);
  const document = PAGES[p] * TOKENS_PER_PAGE;
  const c = costs(document, RATES[r]);
  const possible = fits(document) !== 'no';
  const most = possible ? Math.max(c.everything, c.kept, c.search) : c.search;
  const row = (label: string, names: string[], value: number, set: (i: number) => void) => (
    <div className="mt-2 flex flex-wrap items-center gap-1" role="group" aria-label={label}>
      <span className="mr-1">{label}:</span>
      {names.map((x, i) => (
        <button key={x} type="button" aria-pressed={i === value} onClick={() => set(i)} className={button}>
          {x}
        </button>
      ))}
    </div>
  );

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      {row('Pages', PAGES.map((x) => x.toLocaleString('en-US')), p, setP)}
      {row('Questions per hour', RATES.map(String), r, setR)}
      {row('The questions need', NEEDS, n, setN)}
      <p className="m-0 mt-4 text-xs text-fd-muted-foreground">About {document.toLocaleString('en-US')} tokens. Price of the input for 1,000 questions:</p>
      <ul className="m-0 mt-2 list-none space-y-2 p-0">
        {WAYS.map((w) => {
          const off = w.id !== 'search' && !possible;
          return (
            <li key={w.id} className="m-0">
              <div className="flex justify-between gap-2">
                <span>{w.name}</span>
                <span className="tabular-nums">{off ? 'does not fit' : money(1000 * c[w.id])}</span>
              </div>
              <div className="mt-1 h-2 rounded bg-fd-muted">
                <div className="h-2 rounded" style={{ width: off ? 0 : `${Math.max(0.6, (100 * c[w.id]) / most)}%`, background: w.color }} />
              </div>
            </li>
          );
        })}
      </ul>
      <p role="status" data-testid="context-or-search" className="m-0 mt-4 font-medium">
        {advice(document, RATES[r], n === 1)}
      </p>
      <p className="m-0 mt-3 text-xs text-fd-muted-foreground">
        Assumed: 2 dollars for one million input tokens. The cache lives for 5 minutes after each use; writing costs 1.25 times, reading a tenth. The search sends 3,000 tokens. The quality is not part of this calculation.
      </p>
    </figure>
  );
}
