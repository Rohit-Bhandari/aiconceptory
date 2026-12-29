'use client';

import { useMemo, useState } from 'react';
import { shift } from '@/lib/waitingroom';

const TRIES = [1, 2, 3, 4, 5, 6];
const mins = (v: number | null) => (v === null ? 'grows for ever' : v < 0.95 ? 'under a minute' : `${Math.round(v)} min`);

export function WaitingRoom() {
  const [tries, setTries] = useState(6);
  const [crew, setCrew] = useState(7);
  const [sort, setSort] = useState(false);
  const all = useMemo(() => TRIES.map((t) => shift(t, crew, sort)), [crew, sort]);
  const r = all[tries - 1];
  const totals = all.map((a) => a.total ?? Infinity);
  const best = totals.indexOf(Math.min(...totals)) + 1;
  const possible = Number.isFinite(totals[best - 1]);
  const verdict = !possible
    ? ['No setting helps here.', 'There are too few people. A better threshold does not replace anybody.']
    : r.total === null
      ? [tries > best ? 'The best rate, and the worst hour.' : 'It gives up too early.', tries > best ? 'The bot solves the most here. But those it cannot help arrive late and annoyed, and need longer.' : 'Too much ends up with too few people.']
      : tries === best
        ? ['The shortest way for the customers.', crew >= 10 ? 'With this many people, the bot may hand over early.' : 'With this many people, the bot has to try a little longer.']
        : ['It works, but there is something better.', `With ${crew} people, ${best} ${best === 1 ? 'attempt' : 'attempts'} would cost the customers the least time.`];
  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <label className="block font-medium" htmlFor="room-tries">The bot hands over after {tries} failed {tries === 1 ? 'attempt' : 'attempts'}</label>
      <input id="room-tries" type="range" min={1} max={6} value={tries} onChange={(e) => setTries(Number(e.target.value))} className="mt-1.5 w-full" />
      <label className="mt-3 block font-medium" htmlFor="room-crew">{crew} people on the shift</label>
      <input id="room-crew" type="range" min={4} max={12} value={crew} onChange={(e) => setCrew(Number(e.target.value))} className="mt-1.5 w-full" />
      <label className="mt-2 flex items-start gap-1.5">
        <input type="checkbox" className="mt-1" checked={sort} onChange={(e) => setSort(e.target.checked)} />
        <span>Recognise cases for people at the beginning, and hand them over at once</span>
      </label>
      <p className="m-0 mt-4 text-xs text-fd-muted-foreground">Minutes per customer, for 1 to 6 attempts</p>
      <div className="mt-1 flex h-24 items-end gap-1.5" role="img" aria-label={all.map((a, i) => `${i + 1}: ${a.total === null ? 'queue grows for ever' : `${Math.round(a.total)} minutes`}`).join(', ')}>
        {all.map((a, i) => (
          <div key={i} className="flex h-full flex-1 flex-col items-center justify-end">
            <span className="text-xs tabular-nums">{a.total === null ? '∞' : Math.round(a.total)}</span>
            <div className={`w-full rounded-t ${i + 1 === tries ? 'bg-fd-primary' : 'bg-fd-muted-foreground/40'}`} style={{ height: `${a.total === null ? 80 : Math.min(80, a.total * 4)}%` }} />
          </div>
        ))}
      </div>
      <dl className="m-0 mt-3 grid grid-cols-2 gap-2">
        {[
          ['solved by the bot', `${Math.round(100 * r.solved)}%`],
          ['handed over per hour', String(Math.round(r.handed))],
          ['people busy', r.busy >= 1 ? 'more than possible' : `${Math.round(100 * r.busy)}%`],
          ['wait for a person', mins(r.wait)],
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
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">Invented numbers: 120 customers an hour, 30% of them with something only a person can solve. An attempt takes 2 minutes. A person needs 5 minutes, plus 1.2 for each failed attempt before.</p>
    </figure>
  );
}
