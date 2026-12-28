'use client';

import { useState } from 'react';
import { breakEven, own, provider, VOLUMES, type Shape } from '@/lib/busycard';

const SHAPES: { id: Shape; label: string }[] = [
  { id: 'shifts', label: 'Three rushes a day, at the change of shift' },
  { id: 'day', label: 'All day long, quiet at night' },
  { id: 'even', label: 'Evenly, around the clock' },
  { id: 'night', label: 'Everything at night, nobody is waiting' },
];
const money = (x: number) => (x < 100 ? x.toFixed(0) : (Math.round(x / 10) * 10).toLocaleString('en-GB'));

export function BusyCard() {
  const [shape, setShape] = useState<Shape>('shifts');
  const [perDay, setPerDay] = useState<number>(VOLUMES[0]);
  const [people, setPeople] = useState(false);
  const mine = own(perDay, shape, people);
  const theirs = provider(perDay, shape);
  const wins = mine.dollars < theirs;
  const busy = mine.busy < 0.01 ? 'under 1%' : `${Math.round(100 * mine.busy)}%`;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <fieldset className="m-0 border-0 p-0">
          <legend className="font-medium">When do the notes arrive?</legend>
          <div className="mt-2 space-y-1 text-xs">
            {SHAPES.map((s) => (
              <label key={s.id} className="flex items-start gap-2">
                <input type="radio" name="shape" className="mt-0.5" checked={shape === s.id} onChange={() => setShape(s.id)} />
                {s.label}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="m-0 border-0 p-0">
          <legend className="font-medium">How many a day?</legend>
          <div className="mt-2 space-y-1 text-xs">
            {VOLUMES.map((v) => (
              <label key={v} className="flex items-center gap-2">
                <input type="radio" name="volume" checked={perDay === v} onChange={() => setPerDay(v)} />
                {v.toLocaleString('en-GB')}
              </label>
            ))}
            <label className="flex items-start gap-2 pt-1">
              <input type="checkbox" className="mt-0.5" checked={people} onChange={(e) => setPeople(e.target.checked)} />
              Count the work of looking after it (1,500 a month)
            </label>
          </div>
        </fieldset>
      </div>
      <table className="mt-4 w-full text-xs">
        <thead>
          <tr className="text-left text-fd-muted-foreground">
            <th className="py-1 pr-2 font-normal">Same open model</th>
            <th className="py-1 text-right font-normal">Dollars a month</th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-t border-fd-border">
            <td className="py-1 pr-2">At a provider, per token</td>
            <td className={`py-1 text-right tabular-nums ${wins ? '' : 'font-medium text-green-700 dark:text-green-400'}`}>{money(theirs)}</td>
          </tr>
          <tr className="border-t border-fd-border">
            <td className="py-1 pr-2">
              {mine.cards} rented {mine.cards === 1 ? 'card' : 'cards'}
              {shape === 'night' ? ', switched off afterwards' : ', one of them a spare'}
            </td>
            <td className={`py-1 text-right tabular-nums ${wins ? 'font-medium text-green-700 dark:text-green-400' : ''}`}>{money(mine.dollars)}</td>
          </tr>
        </tbody>
      </table>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        <strong>{wins ? 'Your own cards are cheaper.' : 'The provider is cheaper.'}</strong>{' '}
        {shape === 'night'
          ? 'Nobody is waiting, so the cards work flat out for a few hours, and are then given back.'
          : `Your cards are busy ${busy} of the time on average. They would need to reach ${Math.round(100 * breakEven())}%${people ? ', plus the work' : ''}.`}
      </p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">
        Example values: 1,500 tokens read and 300 written per note. Provider: 0.20 and 0.80 dollars per million tokens, half of that at night. Card: 2 dollars an hour, 5 notes a second, planned for 70%.
      </p>
    </figure>
  );
}
