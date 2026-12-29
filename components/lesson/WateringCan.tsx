'use client';

import { useMemo, useState } from 'react';
import { KINDS, MOST, run } from '@/lib/wateringcan';

const PEOPLE = 100_000;
const n = (v: number) => Math.round(v * PEOPLE).toLocaleString('en-GB');

export function WateringCan() {
  const [budget, setBudget] = useState(14);
  const [personal, setPersonal] = useState(false);
  const r = useMemo(() => run(budget, personal), [budget, personal]);
  const verdict = personal
    ? r.plan.reduce((s, x, i) => s + x * KINDS[i].share, 0) < budget - 0.5
      ? ['More would be possible, but is not worth it.', 'Beyond this point, every further message costs more taps than it brings.']
      : ['Each person gets their own number.', 'The same messages, better distributed.']
    : budget >= 9
      ? ['A wonderful first week.', 'The chart in the office goes up. Nobody shows how many people are still there.']
      : budget >= 5
        ? ['The most that is possible if everybody gets the same.', 'Too few for the fans, too many for those who are easily annoyed.']
        : ['Nearly everybody stays.', 'But some would have liked to hear more.'];
  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <label className="block font-medium" htmlFor="can-budget">{personal ? 'At most' : 'Everybody gets'} {budget} {budget === 1 ? 'message' : 'messages'} a week{personal && ' on average'}</label>
      <input id="can-budget" type="range" min={1} max={MOST} value={budget} onChange={(e) => setBudget(Number(e.target.value))} className="mt-1.5 w-full" />
      <label className="mt-2 flex items-start gap-1.5">
        <input type="checkbox" className="mt-1" checked={personal} onChange={(e) => setPersonal(e.target.checked)} />
        <span>Each kind of person gets their own number</span>
      </label>
      {personal && <p className="m-0 mt-2 text-xs">{KINDS.map((k, i) => `${k.name}: ${r.plan[i]}`).join(', ')}</p>}
      <p className="m-0 mt-4 text-xs text-fd-muted-foreground">People we can still reach, week 1 to 26</p>
      <div className="mt-1 flex h-24 items-end gap-0.5" role="img" aria-label={`Reachable people fall from 100% to ${Math.round(100 * r.reach)}%`}>
        {r.weeks.map((w, i) => <div key={i} className="flex-1 rounded-t bg-fd-primary" style={{ height: `${Math.max(1, 100 * w.reach)}%` }} />)}
      </div>
      <dl className="m-0 mt-3 grid grid-cols-2 gap-2">
        {[
          ['taps in week 1', n(r.first)],
          ['taps in week 26', n(r.last)],
          ['taps in half a year', n(r.total)],
          ['still reachable', `${Math.round(100 * r.reach)}%`],
        ].map(([l, v]) => (
          <div key={l} className="rounded border border-fd-border p-2">
            <dt className="text-xs text-fd-muted-foreground">{l}</dt>
            <dd className="m-0 font-medium tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        <strong>{verdict[0]}</strong> {verdict[1]}
      </p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">Invented numbers: 100,000 people, of these 30% fans, 20% easily annoyed. The best message comes first. Each further one is tapped less often and annoys more.</p>
    </figure>
  );
}
