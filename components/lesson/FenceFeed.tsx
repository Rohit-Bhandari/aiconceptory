'use client';

import { useState } from 'react';
import { feed, POSTS } from '@/lib/fence';

export function FenceFeed() {
  const [comment, setComment] = useState(1);
  const [useful, setUseful] = useState(0);
  const [hide, setHide] = useState(0);
  const [mix, setMix] = useState(false);
  const r = feed(comment, useful, hide, mix);
  const goals = [
    { l: 'comments', v: r.comments, ok: r.comments >= 45 - 1e-9, g: 'at least 45' },
    { l: '"was useful"', v: r.useful, ok: r.useful >= 95 - 1e-9, g: 'at least 95' },
    { l: 'hidden', v: r.hides, ok: r.hides <= 8 + 1e-9, g: 'at most 8' },
  ];
  const done = goals.every((g) => g.ok);
  const slider = (label: string, value: number, max: number, on: (v: number) => void, sign = '') => (
    <label className="block">
      <span className="font-medium">{label}: {value ? sign : ''}{value}</span>
      <input type="range" min={0} max={max} value={value} onChange={(e) => on(+e.target.value)} aria-label={label} className="mt-1 block w-full" />
    </label>
  );
  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <div className="grid gap-3 sm:grid-cols-3">
        {slider('Will comment', comment, 4, setComment)}
        {slider('Will find it useful', useful, 4, setUseful)}
        {slider('Will hide it', hide, 10, setHide, '−')}
      </div>
      <label className="mt-3 flex items-center gap-1.5 text-xs">
        <input type="checkbox" checked={mix} onChange={(e) => setMix(e.target.checked)} />
        Only one of each kind on the page
      </label>
      <ol className="m-0 mt-4 list-none space-y-1.5 p-0">
        {r.page.map((i, place) => (
          <li key={i} className="flex items-baseline justify-between gap-2 rounded border border-fd-border px-2 py-1.5">
            <span>{place + 1}. {POSTS[i].name}</span>
            <span className={`shrink-0 text-xs ${POSTS[i].kind === 'quarrel' ? 'font-medium text-fd-primary' : 'text-fd-muted-foreground'}`}>{POSTS[i].kind}</span>
          </li>
        ))}
      </ol>
      <dl className="m-0 mt-3 grid grid-cols-3 gap-2">
        {goals.map((g) => (
          <div key={g.l} className="rounded border border-fd-border p-2">
            <dt className="text-xs text-fd-muted-foreground">{g.l}</dt>
            <dd className="m-0 font-medium tabular-nums">{g.v.toFixed(0)} <span aria-label={g.ok ? 'reached' : 'not reached'}>{g.ok ? '✓' : '✗'}</span></dd>
            <dd className="m-0 text-xs text-fd-muted-foreground">{g.g}</dd>
          </div>
        ))}
      </dl>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        <strong>{done ? 'All three goals reached.' : r.useful < 60 ? 'A page full of quarrels.' : goals[0].ok ? 'Close.' : 'Useful, but quiet.'}</strong>{' '}
        {done ? 'Lively and useful.' : r.useful < 60 ? 'Lots of comments. And who will still open this app in half a year?' : goals[0].ok ? 'One goal is still missing.' : 'People read it, and hardly anybody talks.'}
      </p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">Invented numbers, per 100 visits. Everybody looks at place 1, about a third at place 5.</p>
    </figure>
  );
}
