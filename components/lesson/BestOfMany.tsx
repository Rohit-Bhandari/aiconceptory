'use client';

import { useState } from 'react';
import { bestOfMany, SIZES, TRIES } from '@/lib/bestofmany';

function Choice<T extends number>({ legend, name, options, value, onChange }: { legend: string; name: string; options: readonly T[]; value: T; onChange: (v: T) => void }) {
  return (
    <fieldset className="m-0 mt-3 border-0 p-0 text-xs">
      <legend className="p-0 text-fd-muted-foreground">{legend}</legend>
      <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
        {options.map((o) => (
          <label key={o} className="flex items-center gap-1.5">
            <input type="radio" name={name} checked={o === value} onChange={() => onChange(o)} />
            {o.toLocaleString('en-GB')}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function BestOfMany() {
  const [k, setK] = useState<(typeof TRIES)[number]>(1);
  const [n, setN] = useState<(typeof SIZES)[number]>(50);
  const [one, setOne] = useState(false);
  const { seen, real, found } = bestOfMany(k, n, one);
  const pct = (x: number) => `${(x * 100).toFixed(1)}%`;
  const luck = (seen - real) * 100;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0 font-medium">You try several prompts and keep the winner</p>
      <Choice legend="Prompts that you try:" name="best-tries" options={TRIES} value={k} onChange={setK} />
      <Choice legend="Test questions:" name="best-size" options={SIZES} value={n} onChange={setN} />
      <label className="mt-3 flex items-start gap-2 text-xs">
        <input type="checkbox" checked={one} onChange={(e) => setOne(e.target.checked)} />
        One of them is really better (85% instead of 80%)
      </label>
      <ul className="m-0 mt-4 list-none space-y-2 p-0">
        {([['What your test shows for the winner', seen, 'seen'], ['What your users really get', real, 'real']] as const).map(([label, v, id]) => (
          <li key={id}>
            <span className="flex justify-between gap-2">
              <span>{label}</span>
              <span data-testid={id} className="font-semibold tabular-nums">{pct(v)}</span>
            </span>
            <span className="mt-0.5 block h-2 rounded bg-fd-muted">
              <span className={`block h-2 rounded ${id === 'real' ? 'bg-green-700 dark:bg-green-400' : 'bg-fd-muted-foreground'}`} style={{ width: pct(v) }} />
            </span>
          </li>
        ))}
      </ul>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        {luck < 0.05 ? 'No choice, no false hope: on average, the test shows the truth.' : `${luck.toFixed(1)} points of the winner’s score are luck.`}
        {one && k > 1 && ` The really better prompt wins in ${(found * 100).toFixed(0)}% of the cases.`}
      </p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">
        Averages, calculated exactly. All prompts are really worth 80% here, apart from the better one. In real life, similar prompts make similar mistakes, and the effect is smaller.
      </p>
    </figure>
  );
}
