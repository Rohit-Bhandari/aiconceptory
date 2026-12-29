'use client';

import { useState } from 'react';
import { result, TRUTH, type Change, type Design } from '@/lib/whichtest';

const CHANGES: { v: Change; l: string }[] = [
  { v: 'photo', l: 'Larger photos in the profiles' },
  { v: 'order', l: 'A new order in the search' },
  { v: 'fee', l: 'Lower fee for plumbers who answer quickly' },
];
const DESIGNS: { v: Design; l: string }[] = [
  { v: 'people', l: 'half of the customers' },
  { v: 'mixed', l: 'one mixed list for everybody' },
  { v: 'hours', l: 'whole city, taking turns by the hour' },
  { v: 'cities', l: 'some cities against others' },
];
const f = (x: number) => `${x < 0 ? '−' : '+'}${Math.abs(x).toFixed(1)}%`;

export function WhichTest() {
  const [change, setChange] = useState<Change>('order');
  const [design, setDesign] = useState<Design>('people');
  const [weeks, setWeeks] = useState(2);
  const [reveal, setReveal] = useState(false);
  const r = result(change, design, weeks);
  const pos = (x: number) => `${Math.min(100, Math.max(0, ((x + 6) / 16) * 100))}%`;
  const text = !r
    ? ['Not possible.', 'You can only mix two orders of the same list. Here, there is no second list.']
    : r.verdict === 'unclear'
      ? ['Nothing to see yet.', 'The range includes zero. This does not mean that the change brings nothing.']
      : r.verdict === 'direction'
        ? ['The new order is better.', 'After a few days already. But you may only trust the direction, not the number.']
        : ['Looks like a clear win.', reveal ? '' : 'Would you believe the number? Uncover the truth.'];
  const radios = <T extends string>(name: string, legend: string, list: { v: T; l: string }[], value: T, on: (v: T) => void) => (
    <fieldset className="m-0 mt-3 border-0 p-0 first:mt-0">
      <legend className="font-medium">{legend}</legend>
      <div className="mt-1 grid gap-1 text-xs sm:grid-cols-2">
        {list.map((o) => (
          <label key={o.v} className="flex items-start gap-1.5">
            <input type="radio" name={name} className="mt-0.5" checked={value === o.v} onChange={() => { on(o.v); setReveal(false); }} />
            {o.l}
          </label>
        ))}
      </div>
    </fieldset>
  );
  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      {radios('change', 'What is new?', CHANGES, change, setChange)}
      {radios('design', 'Who gets it?', DESIGNS, design, setDesign)}
      <label className="mt-3 block">
        <span className="font-medium">How long: {weeks} {weeks === 1 ? 'week' : 'weeks'}</span>
        <input type="range" min={1} max={12} value={weeks} onChange={(e) => setWeeks(+e.target.value)} aria-label="Weeks" className="mt-1 block w-full" />
      </label>
      {r && (
        <div className="mt-4" aria-hidden="true">
          <div className="relative h-8 rounded border border-fd-border">
            <span className="absolute inset-y-0 w-px bg-fd-muted-foreground" style={{ left: pos(0) }} />
            <span className="absolute top-3 h-2 rounded bg-fd-primary/40" style={{ left: pos(r.low), width: `calc(${pos(r.high)} - ${pos(r.low)})` }} />
            <span className="absolute top-2 h-4 w-1 rounded bg-fd-primary" style={{ left: pos(r.shows) }} />
            {reveal && <span className="absolute inset-y-0 w-0.5 bg-emerald-600 dark:bg-emerald-400" style={{ left: pos(TRUTH[change]) }} />}
          </div>
          <div className="relative h-4 text-xs text-fd-muted-foreground"><span className="absolute -translate-x-1/2" style={{ left: pos(0) }}>0</span></div>
        </div>
      )}
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-2 rounded border border-fd-border p-2">
        {r && <>The test shows {f(r.shows)} finished jobs, somewhere between {f(r.low)} and {f(r.high)}. </>}
        <strong>{text[0]}</strong> {text[1]}
        {reveal && r && <> In truth, it is {f(TRUTH[change])}. {r.verdict === 'wrong' ? 'So the test is convincing, and wrong.' : r.verdict === 'right' ? 'This test tells the truth.' : r.verdict === 'direction' ? 'The direction is right.' : r.shows < 1 ? 'This test will never see it, however long you wait.' : 'You need more weeks.'}</>}
      </p>
      {r && !reveal && <button type="button" onClick={() => setReveal(true)} className="mt-2 rounded border border-fd-border px-2 py-1 text-xs hover:bg-fd-accent">Uncover the truth</button>}
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">Invented numbers. The bar shows the 95% range. In reality, nobody ever uncovers the truth for you.</p>
    </figure>
  );
}
