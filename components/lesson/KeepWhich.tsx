'use client';

import { useState } from 'react';
import { BUDGET, keep, type Flag } from '@/lib/keepwhich';

const FLAGS: [Flag, string][] = [['error', 'An error occurred'], ['thumb', 'The customer pressed “bad”'], ['dear', 'Unusually long or expensive']];
const n = (v: number) => Math.round(v).toLocaleString('en-GB');
const pc = (v: number) => `${(100 * v).toFixed(1)}%`;

export function KeepWhich() {
  const [random, setRandom] = useState(100);
  const [on, setOn] = useState<Record<Flag, boolean>>({ error: false, thumb: false, dear: false });
  const [weights, setWeights] = useState(false);
  const r = keep(random, on);
  const any = Object.values(on).some(Boolean);
  const all = Object.values(on).every(Boolean);
  const shown = r.raw === null ? null : weights ? (r.plusMinus === null ? null : r.truth) : r.raw;
  const verdict = r.raw === null
    ? ['Nothing is kept.', 'Either draw blindly, or say what is suspicious.']
    : random === 0
      ? ['You see a lot, and don’t know what you don’t see.', weights ? 'Weights do not help here: nothing was drawn from the inconspicuous ones. The wrong price stays invisible.' : 'And the dashboard says that everything is on fire.']
      : !any || random === 100
        ? random === 100
          ? ['The share is right, and hardly any failures are found.', `${n(r.found)} of 2,500. ${any ? 'Your signs are not used yet: the whole budget is drawn blindly.' : 'Most of what you kept is boring.'}`]
          : ['Part of the budget is unused.', 'What else is to be kept?']
        : !weights
          ? [`The dashboard says ${pc(r.raw)}. The truth is 2.5%.`, 'You looked where it burns, and then counted as if you had looked everywhere.']
          : random < 20
            ? ['The number is right, but shaky.', `Only ${n((BUDGET * random) / 100)} blind draws. And that is the only way of finding the wrong price.`]
            : all
              ? ['Both at once.', `${n(r.found)} failures to learn from, and a share that one can trust.`]
              : ['The number is right.', 'Which signs do you still leave unused?'];
  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0">100,000 conversations today. You may keep <strong>2,000</strong>.</p>
      <label className="mt-3 block font-medium" htmlFor="keep-r">{random}% of them drawn blindly{random < 100 ? `, ${100 - random}% by sign` : ''}</label>
      <input id="keep-r" type="range" min={0} max={100} step={5} value={random} onChange={(e) => setRandom(Number(e.target.value))} className="mt-1.5 w-full" />
      <fieldset className="m-0 mt-2 border-0 p-0">
        <legend className="font-medium">Which signs count?</legend>
        {FLAGS.map(([f, label]) => (
          <label key={f} className="mt-1.5 flex items-start gap-1.5">
            <input type="checkbox" className="mt-1" checked={on[f]} onChange={(e) => setOn({ ...on, [f]: e.target.checked })} />
            <span>{label}</span>
          </label>
        ))}
      </fieldset>
      <p className="m-0 mt-3 text-xs text-fd-muted-foreground">Failures of today, and how many of them you have</p>
      <div className="mt-1 space-y-1">
        {r.rows.filter((g) => g.bad).map((g) => (
          <div key={g.id} className="grid grid-cols-[1fr_5.5rem] items-center gap-2">
            <div>
              <div className="text-xs">{g.name}</div>
              <div className="h-2.5 rounded bg-fd-muted"><div className={`h-full rounded ${g.id === 'silent' ? 'bg-red-600/70' : 'bg-fd-primary'}`} style={{ width: `${(100 * g.kept) / g.n}%` }} /></div>
            </div>
            <span className="self-end text-right tabular-nums">{n(g.kept)} of {n(g.n)}</span>
          </div>
        ))}
      </div>
      <label className="mt-3 flex items-start gap-1.5">
        <input type="checkbox" className="mt-1" checked={weights} onChange={(e) => setWeights(e.target.checked)} />
        <span>Each one counts for as many as it stands for (weights)</span>
      </label>
      <dl className="m-0 mt-3 grid grid-cols-2 gap-2">
        {[
          ['Share of failures, dashboard', shown === null ? 'unknown' : `${pc(shown)}${weights && r.plusMinus !== null ? ` ± ${(100 * r.plusMinus).toFixed(1)}` : ''}`],
          ['Share of failures, truth', pc(r.truth)],
        ].map(([l, v]) => (
          <div key={l} className="rounded border border-fd-border p-2">
            <dt className="text-xs text-fd-muted-foreground">{l}</dt>
            <dd className="m-0 font-medium tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2"><strong>{verdict[0]}</strong> {verdict[1]}</p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">Invented numbers, averages over many days. We assume that whoever reads a kept conversation recognises whether it was a failure.</p>
    </figure>
  );
}
