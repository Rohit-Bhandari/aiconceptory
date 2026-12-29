'use client';

import { useState } from 'react';
import { funnel, LIMIT, type Candidates, type Sketch } from '@/lib/funnel';

const n = (x: number) => x.toLocaleString('en-GB');

export function FunnelBuilder() {
  const [s, setS] = useState<Sketch>({ sources: 'one', candidates: 200, light: false, scored: 200 });
  const r = funnel(s);
  const set = (x: Partial<Sketch>) => setS({ ...s, ...x });
  const radio = <T extends string | number | boolean>(name: string, title: string, options: { v: T; l: string }[], value: T, on: (v: T) => void, off = false) => (
    <fieldset disabled={off} className={`m-0 mt-3 border-0 p-0 first:mt-0 ${off ? 'opacity-40' : ''}`}>
      <legend className="font-medium">{title}</legend>
      <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs">
        {options.map((o) => (
          <label key={o.l} className="flex items-start gap-1.5">
            <input type="radio" name={name} className="mt-0.5" checked={value === o.v} onChange={() => on(o.v)} />
            {o.l}
          </label>
        ))}
      </div>
    </fieldset>
  );
  const loved = Math.round(r.page * 100);
  const steps: [string, string, number, number][] = [
    ['Search', `${n(3_000_000)} → ${n(s.candidates)}`, r.time.search, r.first],
    ...(s.light ? ([['Small model', `${n(s.candidates)} → ${n(r.large)}`, r.time.light, r.first * r.kept]] as [string, string, number, number][]) : []),
    ['Large model', `${n(r.large)} → 10`, r.time.large, r.page],
  ];
  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      {radio('sources', 'Where do the candidates come from?', [{ v: 'one' as const, l: 'one search by similarity' }, { v: 'three' as const, l: 'three different searches' }], s.sources, (v) => set({ sources: v }))}
      {radio('candidates', 'How many does the search bring?', ([200, 1000, 5000] as Candidates[]).map((v) => ({ v, l: n(v) })), s.candidates, (v) => set({ candidates: v }))}
      {radio('light', 'A small, quick model in between?', [{ v: false, l: 'no' }, { v: true, l: 'yes' }], s.light, (v) => set({ light: v }))}
      {radio('scored', 'How many does it pass on to the large one?', ([50, 200, 1000] as const).map((v) => ({ v, l: n(v) })), s.scored, (v) => set({ scored: v }), !s.light)}
      <table className="mt-4 w-full border-collapse text-xs tabular-nums">
        <thead>
          <tr className="text-left text-fd-muted-foreground"><th className="font-normal">Stage</th><th className="font-normal">From → to</th><th className="text-right font-normal">Time</th><th className="text-right font-normal">Still in</th></tr>
        </thead>
        <tbody>
          {steps.map(([name, how, ms, left]) => (
            <tr key={name} className="border-t border-fd-border"><td className="py-1">{name}</td><td>{how}</td><td className="text-right">{Math.round(ms)} ms</td><td className="text-right">{Math.round(left * 100)}</td></tr>
          ))}
        </tbody>
      </table>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        <strong>{loved} of 100 loved patterns reach the page.</strong> {Math.round(r.total)} ms{' '}
        {r.fits ? (loved >= 60 ? 'are quick enough. You will hardly do better than this.' : 'are quick enough.') : `are too slow. Allowed are ${LIMIT}.`}
      </p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">
        “Still in”: of 100 patterns that this person would love, how many have not been thrown out yet? All numbers are invented. Included: 33 ms for the network, features and tidying up.
      </p>
    </figure>
  );
}
