'use client';

import { useState } from 'react';
import { NEVER, run, type Signal } from '@/lib/smokealarm';

const SIGNALS: { id: Signal; label: string }[] = [
  { id: 'complaints', label: 'Complaints from the banks (up to 60 days late)' },
  { id: 'random', label: 'People check 200 random purchases a day' },
  { id: 'odd', label: 'People check 200 of the strangest purchases a day' },
  { id: 'overall', label: 'Share of new devices, all purchases together' },
  { id: 'concert', label: 'Share of new devices, for each concert' },
];
const euros = (v: number) => v.toLocaleString('en-GB');

export function SmokeAlarm() {
  const [on, setOn] = useState<Signal[]>(['complaints']);
  const [rule, setRule] = useState(false);
  const [spread, setSpread] = useState(false);
  const r = run(on, rule, spread);
  const never = r.noticed === NEVER;
  const first = SIGNALS.find((s) => s.id === r.first)?.label;
  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0 font-medium">What do you watch?</p>
      <div className="mt-1.5 grid gap-1.5">
        {SIGNALS.map((s) => (
          <label key={s.id} className="flex items-start gap-1.5">
            <input type="checkbox" className="mt-1" checked={on.includes(s.id)} onChange={(e) => setOn(SIGNALS.map((x) => x.id).filter((x) => (x === s.id ? e.target.checked : on.includes(x))))} />
            <span>{s.label}</span>
          </label>
        ))}
      </div>
      <p className="m-0 mt-3 font-medium">And then?</p>
      <div className="mt-1.5 grid gap-1.5">
        <label className="flex items-start gap-1.5">
          <input type="radio" name="answer" className="mt-1" checked={!rule} onChange={() => setRule(false)} />
          <span>Train the model again (14 days)</span>
        </label>
        <label className="flex items-start gap-1.5">
          <input type="radio" name="answer" className="mt-1" checked={rule} onChange={() => setRule(true)} />
          <span>A quick rule first (1 day)</span>
        </label>
      </div>
      <label className="mt-3 flex items-start gap-1.5 border-t border-fd-border pt-3">
        <input type="checkbox" className="mt-1" checked={spread} onChange={(e) => setSpread(e.target.checked)} />
        <span>The other side learns: spread over 30 concerts</span>
      </label>
      <dl className="m-0 mt-4 grid grid-cols-2 gap-2">
        {[
          ['noticed on day', never ? 'never' : r.noticed],
          ['stopped on day', never ? 'never' : r.stopped],
          ['euros lost', never ? 'more every day' : euros(r.lost)],
          ['checks a day', r.checks],
        ].map(([l, v]) => (
          <div key={l} className="rounded border border-fd-border p-2">
            <dt className="text-xs text-fd-muted-foreground">{l}</dt>
            <dd className="m-0 font-medium tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        <strong>{never ? 'Nobody notices anything.' : r.lost <= 12_000 ? 'Caught early.' : r.noticed <= 3 ? 'Noticed quickly, stopped slowly.' : 'Noticed late.'}</strong>{' '}
        {never ? 'All the charts are green.' : `First to ring: ${first?.toLowerCase()}.`}
        {r.falseAlarms > 0 && ` False alarms: about ${r.falseAlarms.toFixed(0)} a month.`}
      </p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">Invented numbers: 40,000 purchases a day, 400 concerts. From day 1 on, 30 frauds a day with a new trick, 100 euros each.</p>
    </figure>
  );
}
