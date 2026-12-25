'use client';

import { useState } from 'react';
import { CLOCK, costPerRequest, hitShare, QUESTION, type Layout } from '@/lib/cache-cost';

const LAYOUTS: { id: Layout; name: string; blocks: [string, boolean][] }[] = [
  { id: 'fixed', name: 'fixed parts first', blocks: [['tools, rules, manual', true], ['time', false], ['question', false]] },
  { id: 'clock', name: 'time first', blocks: [['time', false], ['tools, rules, manual', true], ['question', false]] },
  { id: 'question', name: 'question before and after', blocks: [['question', false], ['tools, rules, manual', true], ['question', false]] },
];
const SHARED = [1000, 9000, 50_000];
const RATES = [2, 12, 60, 600];
const LIVES = [
  { seconds: 300, write: 1.25, name: '5 minutes' },
  { seconds: 3600, write: 2, name: '1 hour' },
];
const money = (x: number) => (x < 1 ? `${(100 * x).toFixed(0)} cents` : `$${x < 100 ? x.toFixed(2) : Math.round(x).toLocaleString('en-US')}`);

export function CachePlanner() {
  const [layout, setLayout] = useState(0);
  const [shared, setShared] = useState(1);
  const [rate, setRate] = useState(2);
  const [life, setLife] = useState(0);
  const c = { layout: LAYOUTS[layout].id, shared: SHARED[shared], perHour: RATES[rate], lifetime: LIVES[life].seconds, write: LIVES[life].write };
  const { withCache, without } = costPerRequest(c);
  const perDay = (tokens: number) => (tokens * c.perHour * 24) / 1e6;
  const button = 'rounded border border-fd-border px-2 py-0.5 tabular-nums hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';
  const row = (label: string, names: string[], value: number, set: (i: number) => void) => (
    <div className="mt-2 flex flex-wrap items-center gap-1" role="group" aria-label={label}>
      <span className="mr-1">{label}:</span>
      {names.map((n, i) => (
        <button key={n} type="button" aria-pressed={i === value} onClick={() => set(i)} className={button}>
          {n}
        </button>
      ))}
    </div>
  );

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      {row('Order', LAYOUTS.map((l) => l.name), layout, setLayout)}
      {row('Tokens that never change', SHARED.map((x) => x.toLocaleString('en-US')), shared, setShared)}
      {row('Requests per hour', RATES.map(String), rate, setRate)}
      {row('Cache lifetime', LIVES.map((l) => l.name), life, setLife)}
      <div className="mt-4 flex flex-wrap gap-1 text-xs" aria-label="Order of the prompt">
        {LAYOUTS[layout].blocks.map(([name, fixed], i) => (
          <span key={i} className="rounded px-2 py-1 text-white" style={{ background: fixed ? '#1d4ed8' : '#c2410c' }}>
            {name}
          </span>
        ))}
      </div>
      <p className="m-0 mt-1 text-xs text-fd-muted-foreground">Blue never changes. Orange changes. The cache can only use what stands before the first change.</p>
      <div role="status" data-testid="cache-planner" className="mt-4 tabular-nums">
        <p className="m-0 text-lg font-semibold">{Math.round((100 * withCache) / without)}% of the price without a cache</p>
        <p className="m-0 mt-1">
          {Math.round(100 * hitShare(c))}% of the requests find the beginning in the cache. Per day: {money(perDay(withCache))} instead of {money(perDay(without))}.
        </p>
        {withCache > without && <p className="m-0 mt-1 font-medium">Here the cache costs more than it saves.</p>}
      </div>
      <p className="m-0 mt-3 text-xs text-fd-muted-foreground">
        Example prices: $1 per million tokens. Writing costs 1.25 times as much (5 minutes) or twice as much (1 hour), reading a tenth. The time has {CLOCK} tokens and changes every minute, the question has {QUESTION}. Only input is counted. Requests arrive by chance.
      </p>
    </figure>
  );
}
