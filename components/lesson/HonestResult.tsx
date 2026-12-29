'use client';

import { useState } from 'react';
import { NEXT, NORTH, SOUTH_BEFORE, honest, sentence } from '@/lib/honestresult';

const STEPS = ['Just my number', 'Add the south', 'Add the give or take'];
export function HonestResult() {
  const [level, setLevel] = useState(0);
  const [south, setSouth] = useState(9);
  const [reports, setReports] = useState(90);
  const h = honest(south, reports);
  const bars = [
    { name: 'North, before', v: NORTH.before, show: true, own: false },
    { name: 'North, with the model', v: NORTH.after, show: true, own: true },
    { name: 'South, before', v: SOUTH_BEFORE, show: level > 0, own: false },
    { name: 'South, no model', v: south, show: level > 0, own: false },
    { name: 'North, if it had gone like the south', v: h.without, show: level > 0, own: false },
  ];
  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0"><strong>How many days until a dangerous pothole is repaired?</strong> Only the north has Salma’s model. What may she say in the interview?</p>
      <div role="group" aria-label="How much do you say?" className="mt-3 flex flex-wrap gap-2">
        {STEPS.map((s, i) => <button key={s} type="button" aria-pressed={level === i} onClick={() => setLevel(i)} className={`rounded border px-3 py-1.5 ${level === i ? 'border-fd-primary font-medium' : 'border-fd-border hover:bg-fd-muted'}`}>{s}</button>)}
      </div>
      <div className="mt-4 space-y-2">
        {bars.filter((b) => b.show).map((b) => (
          <div key={b.name}>
            <div className="flex justify-between gap-2 text-xs"><span>{b.name}</span><span className="tabular-nums">{b.v.toFixed(1)} days</span></div>
            <div className="mt-0.5 h-2.5 rounded bg-fd-muted"><div className={`h-full rounded ${b.own ? 'bg-fd-primary' : 'bg-fd-muted-foreground/50'}`} style={{ width: `${(100 * b.v) / 16}%` }} /></div>
          </div>
        ))}
      </div>
      {level > 0 && <label className="mt-4 block">South, later: <strong className="tabular-nums">{south.toFixed(1)} days</strong><input aria-label="South, later" type="range" min={6} max={13} step={0.1} value={south} onChange={(e) => setSouth(+e.target.value)} className="mt-1 block w-full accent-fd-primary" /></label>}
      {level > 1 && <label className="mt-3 block">Dangerous potholes per district and period: <strong className="tabular-nums">{reports}</strong><input aria-label="Potholes counted" type="range" min={30} max={600} step={10} value={reports} onChange={(e) => setReports(+e.target.value)} className="mt-1 block w-full accent-fd-primary" /></label>}
      <p data-testid="hr-say" aria-live="polite" className="m-0 mt-4 rounded border border-fd-border p-3 leading-relaxed">{sentence(level, h)}</p>
      {level > 1 && <p data-testid="hr-range" className="m-0 mt-2 text-xs text-fd-muted-foreground tabular-nums">The model’s part lies somewhere between {h.low.toFixed(1)} and {h.high.toFixed(1)} days. {h.clear ? 'Zero isn’t in there.' : 'Zero is in there, too.'}</p>}
      <p className="m-0 mt-3">The next question: <strong data-testid="hr-next">{NEXT[level]}</strong></p>
      <p className="m-0 mt-3 text-xs text-fd-muted-foreground">Invented numbers. The give or take assumes that single repairs differ by about 7 days.</p>
    </figure>
  );
}
