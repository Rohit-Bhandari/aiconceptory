'use client';

import { useMemo, useState } from 'react';
import { MOST, week } from '@/lib/narrowdoor';

const n = (v: number) => Math.round(v).toLocaleString('en-GB').replace('-', '−');

export function NarrowDoor() {
  const [x, setX] = useState(15);
  const [first, setFirst] = useState(false);
  const [doors, setDoors] = useState(false);
  const all = useMemo(() => Array.from({ length: MOST + 1 }, (_, i) => week(i, first, doors)), [first, doors]);
  const r = all[x];
  const best = all.reduce((b, a, i) => (a.gain > all[b].gain + 1e-9 ? i : b), 0);
  const rushed = r.has < r.need - 0.05;
  const verdict = x === 0
    ? ['Nothing happens.', 'No agents, no gain, no trouble.']
    : rushed && r.gain < 0
      ? ['More code, less work done.', 'People only skim it. Repairing what slips through eats up more than the agents save.']
      : rushed && x > best
        ? ['Past the best point.', 'Every further change takes reading time away from all the others.']
        : r.gain < 25
          ? ['Hardly worth it.', 'Describing, reading and repairing cost about as much as the agents save.']
          : x === best
            ? ['The best point for this team.', 'As much as people can really read.']
            : ['There is still room.', 'Everything is read properly.'];
  const top = Math.max(...all.map((a) => Math.abs(a.gain)), 100);
  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <label className="block font-medium" htmlFor="door-x">{x} changes by agents per developer and week</label>
      <input id="door-x" type="range" min={0} max={MOST} value={x} onChange={(e) => setX(Number(e.target.value))} className="mt-1.5 w-full" />
      <label className="mt-2 flex items-start gap-1.5">
        <input type="checkbox" className="mt-1" checked={first} onChange={(e) => setFirst(e.target.checked)} />
        <span>Tests and a second agent look at it before a person does</span>
      </label>
      <label className="mt-1.5 flex items-start gap-1.5">
        <input type="checkbox" className="mt-1" checked={doors} onChange={(e) => setDoors(e.target.checked)} />
        <span>What can easily be undone only gets a short look</span>
      </label>
      <p className="m-0 mt-4 text-xs text-fd-muted-foreground">Hours gained by the team per week, for 0 to {MOST} changes</p>
      <div className="mt-1 flex h-28 gap-0.5" role="img" aria-label={`Best at ${best} changes with ${n(all[best].gain)} hours; now ${n(r.gain)} hours`}>
        {all.map((a, i) => (
          <div key={i} className="flex flex-1 flex-col">
            <div className="flex flex-1 items-end"><div className={`w-full rounded-t ${i === x ? 'bg-fd-primary' : 'bg-fd-muted-foreground/40'}`} style={{ height: `${a.gain > 0 ? Math.max(3, (100 * a.gain) / top) : 0}%` }} /></div>
            <div className="flex-1 border-t border-fd-border"><div className={`w-full rounded-b ${i === x ? 'bg-fd-primary' : 'bg-fd-muted-foreground/40'}`} style={{ height: `${a.gain < 0 ? Math.max(3, (-100 * a.gain) / top) : 0}%` }} /></div>
          </div>
        ))}
      </div>
      <dl className="m-0 mt-3 grid grid-cols-2 gap-2">
        {[
          ['changes written', n(r.written)],
          ['reading time each', x ? `${r.has.toFixed(0)} of ${r.need.toFixed(0)} min` : '–'],
          ['faults that slip through', n(r.slip)],
          ['hours gained', n(r.gain)],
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
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">Invented numbers: 50 developers, together 120 hours a week for reading changes by agents. 35% of these changes have a fault, 18% after the first check. A good change saves 1.5 hours, describing the task costs 15 minutes.</p>
    </figure>
  );
}
