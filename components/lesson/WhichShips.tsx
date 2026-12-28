'use client';

import { useState } from 'react';
import { ship, type Guard, type Main } from '@/lib/whichships';

const MAINS: { v: Main; l: string }[] = [
  { v: 'starts', l: 'books started' },
  { v: 'minutes', l: 'minutes listened' },
  { v: 'liked', l: 'thumbs up' },
  { v: 'finished', l: 'books finished' },
];
const GUARDS: { v: Guard; l: string; s: string }[] = [
  { v: 'early', l: 'stopped after 5 minutes: at most +5%', s: 'stopped early' },
  { v: 'complaints', l: 'complaints: at most +5%', s: 'complaints' },
  { v: 'waiting', l: 'waiting time: at most +100 ms', s: 'too slow' },
  { v: 'small', l: 'small publishers: at most −10%', s: 'small publishers' },
];
const sign = (n: number) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n)}%`;

export function WhichShips() {
  const [main, setMain] = useState<Main>('starts');
  const [guards, setGuards] = useState<Guard[]>([]);
  const { rows, winner } = ship(main, guards);
  const good = winner.renewals > 0;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <fieldset className="m-0 border-0 p-0">
        <legend className="font-medium">The version with the most … wins</legend>
        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs">
          {MAINS.map((m) => (
            <label key={m.v} className="flex items-center gap-1.5">
              <input type="radio" name="main" checked={main === m.v} onChange={() => setMain(m.v)} />
              {m.l}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="m-0 mt-3 border-0 p-0">
        <legend className="font-medium">… unless it breaks one of these</legend>
        <div className="mt-1 grid gap-1 text-xs sm:grid-cols-2">
          {GUARDS.map((g) => (
            <label key={g.v} className="flex items-center gap-1.5">
              <input type="checkbox" checked={guards.includes(g.v)} onChange={(e) => setGuards(e.target.checked ? [...guards, g.v] : guards.filter((x) => x !== g.v))} />
              {g.l}
            </label>
          ))}
        </div>
      </fieldset>
      <ul className="m-0 mt-4 list-none space-y-1 p-0">
        {rows.map((r) => (
          <li key={r.id} className={`m-0 flex items-baseline justify-between gap-3 rounded border px-2 py-1 ${r.id === winner.id ? 'border-fd-primary' : 'border-fd-border'} ${r.stoppedBy.length ? 'text-fd-muted-foreground' : ''}`}>
            <span className={r.stoppedBy.length ? 'line-through' : ''}>{r.name}</span>
            <span className="text-right text-xs tabular-nums">
              {r.stoppedBy.length ? GUARDS.filter((g) => r.stoppedBy.includes(g.v)).map((g) => g.s).join(', ') : sign(r[main])}
            </span>
          </li>
        ))}
      </ul>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        <strong>“{winner.name}” goes live.</strong> Half a year later, renewals are at {sign(winner.renewals)}.{' '}
        {good ? `You found it, with ${guards.length === 1 ? 'one guardrail' : `${guards.length} guardrails`}.` : 'Your numbers did not see that coming.'}
      </p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">
        All numbers are invented. In reality, nobody shows you the last line in time. This is exactly the problem.
      </p>
    </figure>
  );
}
