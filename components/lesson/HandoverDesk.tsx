'use client';

import { useId, useState } from 'react';
import { LIMITS, TOPICS, TOTAL, cheapest, outcome } from '@/lib/handover';

const button = 'rounded border border-fd-border px-2 py-0.5 text-xs hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';
const money = (v: number) => `${Math.round(v).toLocaleString('en-US')} dollars`;

export function HandoverDesk() {
  const id = useId();
  const [topic, setTopic] = useState(1);
  const [limit, setLimit] = useState(0);
  const { damage } = TOPICS[topic];
  const o = outcome(limit, damage);
  const best = cheapest(damage);
  const costs = LIMITS.map((l) => outcome(l, damage).cost);
  // Square root, so that the small bars stay visible beside 128,000 dollars.
  const height = (c: number) => `${(100 * Math.sqrt(c)) / Math.sqrt(Math.max(...costs))}%`;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0 font-medium">Who answers these 1,000 messages?</p>
      <div className="mt-2 flex flex-wrap gap-1" role="group" aria-label="Topic">
        {TOPICS.map((t, i) => (
          <button key={t.name} type="button" className={button} aria-pressed={i === topic} onClick={() => setTopic(i)}>
            {t.name}: a wrong answer costs {t.damage} dollars
          </button>
        ))}
      </div>
      <label htmlFor={`${id}-limit`} className="mt-4 flex justify-between gap-2">
        <span>The machine answers alone if it is at least … certain</span>
        <strong>{limit === 100 ? 'never' : `${limit}%`}</strong>
      </label>
      <input id={`${id}-limit`} type="range" min={0} max={100} step={10} value={limit} onChange={(e) => setLimit(Number(e.target.value))} className="mt-1 w-full" />
      <div className="mt-3 flex h-24 items-end gap-1" aria-hidden>
        {LIMITS.map((l, i) => (
          <div key={l} className={`flex-1 rounded-t ${l === limit ? 'bg-fd-foreground' : 'bg-fd-foreground/25'}`} style={{ height: height(costs[i]) }} />
        ))}
      </div>
      <p className="m-0 mt-1 text-center text-xs text-fd-muted-foreground">Total cost for each limit, from 0% to “never”</p>
      <div role="status" data-testid="handover-desk" className="mt-3 rounded bg-fd-muted p-3">
        <p className="m-0">
          Machine: <strong>{o.machine}</strong> of {TOTAL}. Person: <strong>{o.person}</strong>. Wrong answers by the machine:{' '}
          <strong>{Math.round(o.wrong)}</strong>.
        </p>
        <p className="m-0 mt-1">
          Total cost: <strong>{money(o.cost)}</strong>
        </p>
        <p className="m-0 mt-1 font-medium">{limit === best ? 'This is the cheapest limit for this topic.' : `Not the cheapest yet. ${limit < best ? 'Be more careful.' : 'You can allow more.'}`}</p>
      </div>
    </figure>
  );
}
