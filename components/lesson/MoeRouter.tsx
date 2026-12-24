'use client';

import { useState } from 'react';
import data from '@/lib/data/moe-router.json';
import { route } from '@/lib/moe';

const BLUE = '#2563eb';
const VIOLET = '#7c3aed';
const SKEWS = [
  { name: 'Balanced router', value: 0 },
  { name: 'Has favourites', value: 1 },
  { name: 'Nearly collapsed', value: 2 },
];
const CAPACITIES = [
  { name: 'No limit', value: 0 },
  { name: '1.0', value: 1 },
  { name: '1.25', value: 1.25 },
  { name: '2.0', value: 2 },
];
const EXPERTS = data.preference.length;
const TOKENS = data.scores.length;

function Choice<T extends string | number>({ label, options, value, onPick }: { label: string; options: { name: string; value: T }[]; value: T; onPick: (v: T) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-1 text-sm" role="group" aria-label={label}>
      <span className="mr-1">{label}:</span>
      {options.map((o) => (
        <button
          key={o.name}
          type="button"
          aria-pressed={o.value === value}
          onClick={() => onPick(o.value)}
          className="rounded border border-fd-border px-2 py-0.5 tabular-nums hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold"
        >
          {o.name}
        </button>
      ))}
    </div>
  );
}

export function MoeRouter() {
  const [k, setK] = useState(2);
  const [skew, setSkew] = useState(1);
  const [capacity, setCapacity] = useState(0);
  const [token, setToken] = useState(0);
  const r = route(data.scores, data.preference, k, skew, capacity);
  const max = Math.max(...r.load, r.room, 1);
  const idle = r.load.filter((x) => x === 0).length;
  const empty = r.room ? 1 - r.load.reduce((a, b) => a + b, 0) / (r.room * EXPERTS) : 0;
  const picks = r.chosen[token];

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">
        {TOKENS} tokens arrive at a layer with {EXPERTS} experts. The router picks experts for each token. The scores are made up, to show the behaviour.
      </p>
      <div className="mt-3 space-y-2">
        <Choice label="Experts used per token" options={[1, 2, 4].map((v) => ({ name: String(v), value: v }))} value={k} onPick={setK} />
        <Choice label="Router" options={SKEWS} value={skew} onPick={setSkew} />
        <Choice label="Capacity factor" options={CAPACITIES} value={capacity} onPick={setCapacity} />
      </div>
      <ul className="m-0 mt-4 list-none space-y-1.5 p-0 text-sm" aria-label="Tokens per expert">
        {r.load.map((n, e) => {
          const slot = picks.indexOf(e);
          const hit = slot >= 0;
          return (
            <li key={e} className="flex items-center gap-2">
              <span className={`w-16 shrink-0 ${hit ? 'font-semibold' : ''}`}>Expert {e + 1}</span>
              <span className="relative h-4 min-w-0 flex-1 rounded-sm bg-fd-muted">
                <span className="block h-4 rounded-sm" style={{ width: `${(100 * n) / max}%`, background: hit ? VIOLET : BLUE, opacity: hit ? 1 : 0.6 }} />
                {r.room > 0 && <span className="absolute -top-0.5 h-5 border-l-2 border-dashed border-fd-foreground" style={{ left: `calc(${(100 * r.room) / max}% - 2px)` }} />}
              </span>
              <span className="w-6 shrink-0 text-right tabular-nums" data-testid="load">
                {n}
              </span>
            </li>
          );
        })}
      </ul>
      <label className="mt-3 flex min-w-0 items-center gap-2 text-sm">
        <span className="shrink-0">Follow token</span>
        <input aria-label="Follow token" type="range" min={0} max={TOKENS - 1} value={token} onChange={(e) => setToken(Number(e.currentTarget.value))} className="min-w-0 flex-1 accent-fd-primary" />
        <span className="w-6 text-right tabular-nums">{token + 1}</span>
      </label>
      <div role="status" className="mt-3 border-t border-fd-border pt-3 text-sm" data-testid="moe-status">
        <p className="m-0">
          Token {token + 1} goes to {picks.map((e, i) => `expert ${e + 1}${r.kept[token][i] ? '' : ' (full, so it is dropped there)'}`).join(' and ')}.
        </p>
        <p className="m-0 mt-1 tabular-nums">
          Work per token: <strong>{k} of {EXPERTS}</strong> experts. Memory: all {EXPERTS}, always.
        </p>
        {r.room > 0 ? (
          <p className="m-0 mt-1 tabular-nums">
            Places per expert: {r.room}. Dropped: <strong>{r.dropped}</strong> of {TOKENS * k} choices. Empty places: <strong>{Math.round(100 * empty)}%</strong>.
          </p>
        ) : (
          <p className="m-0 mt-1">No limit, so nothing is dropped, but the busiest expert decides how long the layer takes.</p>
        )}
        {idle > 0 && (
          <p className="m-0 mt-1">
            {idle} {idle === 1 ? 'expert gets' : 'experts get'} no tokens. In training, an idle expert learns nothing, so it stays unpopular.
          </p>
        )}
      </div>
    </figure>
  );
}
