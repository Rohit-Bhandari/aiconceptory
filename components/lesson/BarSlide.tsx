'use client';

import { useMemo, useState } from 'react';
import { COUNTERS, TARGET, TOLERANCE, evening, type Counter, type Setup } from '@/lib/barslide';

const W = 180;
export function BarSlide() {
  const [s, setS] = useState<Setup>({ counter: 'same', width: 0, measured: false, watch: false });
  const { lo, hi, share, ends, hit } = useMemo(() => evening(s), [s]);
  const change = (x: Partial<Setup>) => setS({ ...s, ...x });
  const short = ends.filter((e) => e < TARGET - TOLERANCE).length, far = ends.filter((e) => e > TARGET + TOLERANCE).length;
  const pct = Math.round(100 * hit), sim = Math.round(100 * (s.watch ? 1 : share));
  const verdict = hit >= 0.95
    ? [`${pct}% stop in front of the guest.`, s.watch ? 'It pushes carefully, sees how the counter behaves, and pushes again.' : s.counter === 'same' ? 'The real counter is just like the one in the simulation. How often does that happen?' : 'Measured, set in the simulation, done. As long as nothing changes.']
    : s.watch
      ? [`${pct}% stop in front of the guest.`, 'It looks, but the counter is outside of what it has practised. So it doesn’t believe its eyes.']
      : [`${pct}% stop in front of the guest.`, far > short ? 'Most of the others slide past, some of them off the counter.' : 'Most of the others stop too early.'];
  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0">A robot slides glasses to a guest who is sitting one metre away. It has practised only in a simulation. <strong>Tonight, it is standing at a real counter.</strong></p>
      <fieldset className="mt-3"><legend className="font-medium">The real counter is …</legend>
        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1">{(Object.keys(COUNTERS) as Counter[]).map((c) => <label key={c} className="flex items-center gap-1.5"><input type="radio" name="bs-c" checked={s.counter === c} onChange={() => change({ counter: c })} />{COUNTERS[c].name}</label>)}</div>
      </fieldset>
      <label className="mt-3 block font-medium" htmlFor="bs-w">In the simulation, the friction varied by ±{s.width}%</label>
      <input id="bs-w" type="range" min={0} max={60} step={10} value={s.width} onChange={(e) => change({ width: Number(e.target.value) })} className="mt-1.5 w-full" />
      <label className="mt-1.5 flex items-start gap-1.5"><input type="checkbox" className="mt-1" checked={s.measured} onChange={(e) => change({ measured: e.target.checked })} /><span>Somebody measured the real counter beforehand</span></label>
      <label className="mt-1.5 flex items-start gap-1.5"><input type="checkbox" className="mt-1" checked={s.watch} onChange={(e) => change({ watch: e.target.checked })} /><span>It may push gently, look, and push again</span></label>
      <svg viewBox="0 0 360 96" className="mt-4 w-full rounded border border-fd-border" role="img" aria-label={`${pct}% of the glasses stop in front of the guest`}>
        <rect x={(2 * (TARGET - TOLERANCE) * 180) / W} width={(4 * TOLERANCE * 180) / W} y={0} height={96} className="fill-emerald-600/25" />
        {ends.map((e, i) => <circle key={i} cx={2 * Math.min(W - 3, e) * (180 / W)} cy={8 + ((i * 37) % 80)} r={2.2} className={Math.abs(e - TARGET) <= TOLERANCE ? 'fill-emerald-600' : 'fill-red-600'} />)}
      </svg>
      <p className="m-0 mt-1 text-xs text-fd-muted-foreground">200 glasses, pushed from the left. Green strip: in front of the guest. At the right edge, they fall off the counter.</p>
      <dl className="mt-3 grid grid-cols-2 gap-2">
        <div className="rounded border border-fd-border p-2"><dt className="text-xs text-fd-muted-foreground">In the simulation</dt><dd className="m-0 text-lg font-semibold tabular-nums">{sim}%</dd></div>
        <div className="rounded border border-fd-border p-2"><dt className="text-xs text-fd-muted-foreground">At the real counter</dt><dd data-testid="real" className="m-0 text-lg font-semibold tabular-nums">{pct}%</dd></div>
      </dl>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2"><strong>{verdict[0]}</strong> {verdict[1]}</p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">Real physics for a sliding glass, with a little scatter in hand and surface. It practised with a friction of {lo.toFixed(2)}{hi > lo ? ` to ${hi.toFixed(2)}` : ''}. The real counters: 0.25, 0.10, and anything from 0.10 to 0.40.</p>
    </figure>
  );
}
