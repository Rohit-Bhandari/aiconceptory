'use client';

import { useMemo, useState } from 'react';
import { morning } from '@/lib/mondaycalls';

const W = 320, H = 120, TOP = 240;
export function MondayCalls() {
  const [warm, setWarm] = useState(20);
  const [delay, setDelay] = useState(3);
  const [capped, setCapped] = useState(false);
  const r = useMemo(() => morning(warm, delay, capped ? 120 : 400), [warm, delay, capped]);
  const path = (k: 'active' | 'ready') => r.line.map((x, i) => `${i ? 'L' : 'M'}${((i / 59) * W).toFixed(1)},${(H - (Math.min(TOP, x[k]) / TOP) * H).toFixed(1)}`).join('');
  const left = Math.round(r.left);
  const verdict = capped
    ? ['The contract is the narrowest point.', 'No matter how many computers are ready: the telephone company only lets 120 calls through at a time.']
    : left === 0
      ? [warm > 160 ? 'Nobody has to wait, but you’re paying for empty places.' : 'Nobody has to wait.', 'The places were there before the first call. For a peak that comes every Monday, one needs a calendar and no clever controller.']
      : [`${left} people hang up.`, delay > 1 ? 'New places are ordered in time. They arrive when the peak is over.' : 'Even one minute is too long if everybody calls at eight.'];
  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <label className="block font-medium" htmlFor="mon-warm">{warm} places ready at eight o’clock</label>
      <input id="mon-warm" type="range" min={20} max={220} step={20} value={warm} onChange={(e) => setWarm(Number(e.target.value))} className="mt-1.5 w-full" />
      <label className="mt-3 block font-medium" htmlFor="mon-delay">A new place takes {delay} {delay === 1 ? 'minute' : 'minutes'} to be ready</label>
      <input id="mon-delay" type="range" min={1} max={5} value={delay} onChange={(e) => setDelay(Number(e.target.value))} className="mt-1.5 w-full" />
      <label className="mt-2 flex items-start gap-2"><input type="checkbox" className="mt-1" checked={capped} onChange={(e) => setCapped(e.target.checked)} /><span>The contract with the telephone company allows 120 calls at a time</span></label>
      <svg viewBox={`-4 -6 ${W + 8} ${H + 24}`} className="mt-4 w-full" role="img" aria-label={`From eight to nine o’clock: at most ${Math.round(r.peak)} calls at the same time, ${left} callers hang up`}>
        <line x1={0} y1={H} x2={W} y2={H} className="stroke-fd-border" />
        <path d={`${path('active')}L${W},${H}L0,${H}Z`} className="fill-fd-primary/25" />
        <path d={path('active')} fill="none" strokeWidth={1.5} className="stroke-fd-primary" />
        <path d={path('ready')} fill="none" strokeWidth={1.5} strokeDasharray="4 3" className="stroke-fd-foreground" />
        {['8:00', '8:20', '8:40', '9:00'].map((l, i) => <text key={l} x={(i / 3) * W} y={H + 13} fontSize={9} textAnchor={i === 0 ? 'start' : i === 3 ? 'end' : 'middle'} className="fill-fd-muted-foreground">{l}</text>)}
      </svg>
      <p className="m-0 mt-1 text-xs text-fd-muted-foreground">Filled: calls. Dashed: places that are ready.</p>
      <dl className="m-0 mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[['callers', Math.round(r.calls).toLocaleString('en-GB')], ['have to wait', String(Math.round(r.waited))], ['hang up', String(left)], ['places empty', `${Math.round(100 * r.idle)}%`]].map(([l, v]) => (
          <div key={l} className="rounded border border-fd-border p-2"><dt className="text-xs text-fd-muted-foreground">{l}</dt><dd className="m-0 font-medium tabular-nums">{v}</dd></div>
        ))}
      </dl>
      <p data-testid="mon-verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2"><strong>{verdict[0]}</strong> {verdict[1]}</p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">Invented numbers: 60 calls a minute at eight, falling to about 12. A call lasts 3.5 minutes. Whoever waits gives up after a minute on average. New places are ordered as soon as more than three quarters are taken.</p>
    </figure>
  );
}
