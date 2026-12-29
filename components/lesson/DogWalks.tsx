'use client';

import { useState } from 'react';
import { season, WALKS, type Learn } from '@/lib/dogwalks';

const LEARN: { v: Learn; l: string }[] = [
  { v: 'count', l: 'how often a walk was taken' },
  { v: 'shown', l: 'taken, per time shown' },
  { v: 'seen', l: 'taken, per time really looked at' },
  { v: 'shuffled', l: 'only from the shuffled lists' },
];

export function DogWalks() {
  const [learn, setLearn] = useState<Learn>('count');
  const [shuffled, setShuffled] = useState(0);
  const [turns, setTurns] = useState(false);
  const r = season(learn, shuffled, turns);
  const found = r.best === 1;
  const crowded = r.busiest > 0.4;
  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <fieldset className="m-0 border-0 p-0">
        <legend className="font-medium">The app learns from</legend>
        <div className="mt-1 grid gap-1 text-xs sm:grid-cols-2">
          {LEARN.map((o) => (
            <label key={o.v} className="flex items-start gap-1.5">
              <input type="radio" name="learn" className="mt-0.5" checked={learn === o.v} onChange={() => setLearn(o.v)} />
              {o.l}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="m-0 mt-3 border-0 p-0">
        <legend className="font-medium">People who get a shuffled list</legend>
        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs">
          {[0, 0.01, 0.05, 0.1, 0.3].map((x) => (
            <label key={x} className="flex items-center gap-1.5">
              <input type="radio" name="shuffled" checked={shuffled === x} onChange={() => setShuffled(x)} />
              {x === 0 ? 'nobody' : `${x * 100}%`}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="mt-3 flex items-center gap-1.5 text-xs">
        <input type="checkbox" checked={turns} onChange={(e) => setTurns(e.target.checked)} />
        The best three take turns at the top
      </label>
      <p className="m-0 mt-4 font-medium">After half a year: 1,000 people, one week</p>
      <ol className="m-0 mt-1 list-none space-y-1 p-0 text-xs">
        {r.order.map((i, place) => (
          <li key={i} className={`flex items-center gap-2 ${place >= 5 ? 'opacity-50' : ''}`}>
            <span className="w-28 shrink-0">{place < 5 ? `${place + 1}. ` : '– '}{WALKS[i].name}</span>
            <span className="h-2 rounded bg-fd-primary/60" style={{ width: `${(r.week[i] / 450) * 55}%` }} />
            <span className="tabular-nums text-fd-muted-foreground">{Math.round(r.week[i])}</span>
          </li>
        ))}
      </ol>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        {Math.round(r.total)} walks, {Math.round(r.busiest * 100)}% of them on the busiest path.{' '}
        <strong>
          {found && !crowded ? 'The best walk is found, and nobody is trampling anything.' : found ? 'The best walk is found. But everybody goes there.' : r.best > 5 ? 'Nobody ever hears of the new walk.' : 'The new walk is stuck behind the old one.'}
        </strong>
      </p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">Invented numbers. The new larch wood is the walk that people like best. The app shows five of eight. Everybody looks at place 1, half at place 2, a tenth at place 5.</p>
    </figure>
  );
}
