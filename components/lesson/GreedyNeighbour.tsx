'use client';

import { useMemo, useState } from 'react';
import { simulate, type Rule } from '@/lib/greedyneighbour';

const RULES: [Rule, string][] = [
  ['fifo', 'First come, first served'],
  ['wall', 'Two places for each team, fixed'],
  ['requests', 'Take turns, one request each'],
  ['work', 'Take turns, by computing time'],
];
const span = (s: number) => (s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${s % 60 ? `${s % 60} s` : ''}`.trim());

export function GreedyNeighbour() {
  const [rule, setRule] = useState<Rule>('fifo');
  const [cut, setCut] = useState(false);
  const r = useMemo(() => simulate(rule, cut), [rule, cut]);
  const verdict = rule === 'fifo'
    ? ['The passenger in the wheelchair is waiting.', cut ? 'Cutting the work into pieces does not help if all the pieces are in front of her.' : 'Everything is busy, and the dashboard of the platform looks splendid.']
    : rule === 'wall'
      ? ['Nobody disturbs anybody.', `And ${Math.round(100 * (1 - r.busy))}% of the cards stand idle, while finance needs 25 minutes instead of under 10.`]
      : rule === 'requests'
        ? cut
          ? ['Better, but still not equal.', 'A turn of finance is now worth 5 seconds, one of translation 2. Whoever counts requests has not counted work.']
          : ['The gate is happy. Translation is not.', 'Its requests are ten times smaller than those of finance. One turn each, that is not the same amount.']
        : cut
          ? ['Good for everybody.', 'The gate hardly waits, nothing stands idle, and translation is finished first, as it has less to do.']
          : ['Fair, but the gate waits a few seconds.', 'All the places are taken by long jobs just then. Can they be interrupted?'];
  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <fieldset className="m-0 border-0 p-0">
        <legend className="font-medium">Who gets the next free place?</legend>
        {RULES.map(([id, label]) => (
          <label key={id} className="mt-1.5 flex items-start gap-1.5">
            <input type="radio" name="greedy-rule" className="mt-1" checked={rule === id} onChange={() => setRule(id)} />
            <span>{label}</span>
          </label>
        ))}
      </fieldset>
      <label className="mt-3 flex items-start gap-1.5">
        <input type="checkbox" className="mt-1" checked={cut} onChange={(e) => setCut(e.target.checked)} />
        <span>Cut the long jobs of finance into pieces of 5 seconds</span>
      </label>
      <dl className="m-0 mt-3 grid grid-cols-2 gap-2">
        {[
          ['Gate assistant waits', span(r.gate), r.gate > 10],
          ['Staff chat waits', span(r.chat), r.chat > 10],
          ['Translation finished after', span(r.translation), false],
          ['Finance finished after', span(r.finance), false],
        ].map(([l, v, bad]) => (
          <div key={l as string} className={`rounded border p-2 ${bad ? 'border-red-600/60 bg-red-600/5' : 'border-fd-border'}`}>
            <dt className="text-xs text-fd-muted-foreground">{l}</dt>
            <dd className="m-0 font-medium tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-3 flex items-center gap-2">
        <span className="text-xs text-fd-muted-foreground">Cards busy</span>
        <div className="h-3 flex-1 rounded bg-fd-muted"><div className="h-full rounded bg-fd-primary" style={{ width: `${100 * r.busy}%` }} /></div>
        <span className="w-10 text-right tabular-nums">{Math.round(100 * r.busy)}%</span>
      </div>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2"><strong>{verdict[0]}</strong> {verdict[1]}</p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">Invented numbers: 8 places. The gate sends 1 second of work every 4 seconds, the chat 4 seconds every 6. At one moment, translation hands in 500 jobs of 2 seconds, and finance 150 of 20. Waiting times: the slowest 5% wait longer than this. Busy: in the first four minutes after that moment.</p>
    </figure>
  );
}
