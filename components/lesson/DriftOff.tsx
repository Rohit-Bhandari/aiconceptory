'use client';

import { useMemo, useState } from 'react';
import { result, type Hand } from '@/lib/driftoff';

const COUNTS = [4, 8, 16, 32, 48];

export function DriftOff() {
  const [n, setN] = useState(0);
  const [hand, setHand] = useState<Hand>('calm');
  const [rounds, setRounds] = useState(0);
  const { points, corrected, reach, paths, stay } = useMemo(() => result(COUNTS[n], hand, rounds), [n, hand, rounds]);
  const y = (v: number) => 60 - Math.max(-1.2, Math.min(1.2, v)) * 48;
  const verdict = rounds
    ? [`${stay} of 20 stay on the rolls.`, `${corrected} corrected moments were enough. They come from exactly the places where the copy gets lost.`]
    : stay === 20
      ? [`${stay} of 20 stay on the rolls.`, 'The shaky hand kept ending up beside the middle, and had to find its way back. So the copy has seen that, too.']
      : stay === 0
        ? ['None of the 20 stays on the rolls.', 'The copy has only ever seen the middle.']
        : [`${stay} of 20 stay on the rolls.`, hand === 'calm' ? 'More of the same helps, but slowly. Hardly anything new is in it.' : 'Shaky, and yet better than the same number of careful demonstrations.'];
  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0">An arm has learned from Samira how to pull a brush along a row of rolls. <strong>Does it stay on them when it works alone?</strong></p>
      <label className="mt-3 block font-medium" htmlFor="do-n">Samira shows it {COUNTS[n]} times</label>
      <input id="do-n" type="range" min={0} max={4} value={n} onChange={(e) => setN(Number(e.target.value))} className="mt-1.5 w-full" />
      <fieldset className="mt-2"><legend className="font-medium">Her hand is …</legend>
        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1">{([['calm', 'very calm'], ['wobbly', 'shaky']] as const).map(([h, t]) => <label key={h} className="flex items-center gap-1.5"><input type="radio" name="do-h" checked={hand === h} onChange={() => setHand(h)} />{t}</label>)}</div>
      </fieldset>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button type="button" disabled={rounds === 2} className="rounded border border-fd-border bg-fd-background px-3 py-1 font-medium disabled:opacity-50" onClick={() => setRounds(rounds + 1)}>Let it try, and correct it</button>
        <button type="button" disabled={!rounds} className="rounded border border-fd-border bg-fd-background px-3 py-1 disabled:opacity-50" onClick={() => setRounds(0)}>Without corrections</button>
        <span className="text-xs text-fd-muted-foreground">{rounds} {rounds === 1 ? 'round' : 'rounds'} of corrections</span>
      </div>
      <p className="m-0 mt-3 text-xs text-fd-muted-foreground">20 attempts, from left to right. Between the lines are the rolls, outside is the table. Blue strip: places that occur in the training data.</p>
      <svg viewBox="0 0 360 120" className="mt-1 w-full rounded border border-fd-border" role="img" aria-label={`${stay} of 20 attempts stay on the rolls`}>
        <rect x={0} width={360} y={y(reach)} height={y(-reach) - y(reach)} className="fill-sky-600/20" />
        {[1, -1].map((v) => <line key={v} x1={0} x2={360} y1={y(v)} y2={y(v)} strokeWidth={1} strokeDasharray="4 3" className="stroke-fd-foreground/60" />)}
        {paths.map((p, k) => {
          const off = Math.abs(p[p.length - 1]) > 1;
          return <g key={k}><polyline points={p.map((v, j) => `${j * 6},${y(v).toFixed(1)}`).join(' ')} fill="none" strokeWidth={1.2} className={off ? 'stroke-red-600/70' : 'stroke-emerald-600/60'} />{off && <circle cx={(p.length - 1) * 6} cy={y(p[p.length - 1])} r={2.5} className="fill-red-600" />}</g>;
        })}
      </svg>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2"><strong>{verdict[0]}</strong> {verdict[1]} <span className="text-fd-muted-foreground">Training data: {points.toLocaleString('en-US')} moments.</span></p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">Really learned, in a very small world: the copy does what Samira did in the seven most similar moments. When it works alone, the tray gets bumped more than while she was showing it.</p>
    </figure>
  );
}
