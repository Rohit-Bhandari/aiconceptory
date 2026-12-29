'use client';

import { useEffect, useState } from 'react';
import { END, GRIP, OPENING, follow, type Setup } from '@/lib/beltcup';

const W = 45; // cm of belt shown
const LOOK = [[0, 'at once'], [50, '0.05 s late'], [200, '0.2 s late']] as const;

export function BeltCup() {
  const [s, setS] = useState<Setup>({ gain: 3, delay: 200, joints: false, belt: false });
  const [t, setT] = useState<number>(GRIP[1]);
  const [playing, setPlaying] = useState(false);
  const { cup, hand, gap, worst, overshoot } = follow(s);
  const change = (x: Partial<Setup>) => { setS({ ...s, ...x }); setPlaying(false); setT(GRIP[1]); };
  useEffect(() => {
    if (!playing) return;
    if (t >= END) { setPlaying(false); return; }
    const id = setTimeout(() => setT((v) => Math.min(END, v + 0.02)), 40);
    return () => clearTimeout(id);
  }, [playing, t]);

  const i = Math.min(gap.length - 1, Math.round(t * 100));
  const good = worst <= OPENING;
  const y = (g: number) => 60 - Math.max(-22, Math.min(22, g)) * 2.5;
  const verdict = good
    ? ['The gripper gets the cup.', s.delay === 200 ? 'The model is as slow as before. The fast loop below it and the forecast make up for it.' : 'With such a quick camera, a simple rule is enough.']
    : overshoot
      ? ['The hand swings to and fro.', 'It corrects a mistake that it has long since corrected. The picture is old.']
      : [`The hand is ${gap[Math.round(GRIP[1] * 100)].toFixed(1)} cm behind.`, s.gain < 6 ? 'It corrects too timidly to catch up in time.' : 'It goes to where the cup was.'];
  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0">A cup rides past on a belt. After one second, the gripper closes. <strong>Does it get the cup?</strong></p>
      <fieldset className="mt-3"><legend className="font-medium">The model sees the cup …</legend>
        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1">{LOOK.map(([d, n]) => <label key={d} className="flex items-center gap-1.5"><input type="radio" name="bc-d" checked={s.delay === d} onChange={() => change({ delay: d })} />{n}</label>)}</div>
      </fieldset>
      <label className="mt-3 block font-medium" htmlFor="bc-g">How strongly does the hand correct? {s.gain}</label>
      <input id="bc-g" type="range" min={1} max={20} value={s.gain} onChange={(e) => change({ gain: Number(e.target.value) })} className="mt-1.5 w-full" />
      <label className="mt-1.5 flex items-start gap-1.5"><input type="checkbox" className="mt-1" checked={s.joints} onChange={(e) => change({ joints: e.target.checked })} /><span>It feels its own joints, at once and without the camera</span></label>
      <label className="mt-1.5 flex items-start gap-1.5"><input type="checkbox" className="mt-1" checked={s.belt} onChange={(e) => change({ belt: e.target.checked })} /><span>It knows how fast the belt is running</span></label>

      <div className="relative mt-4 h-16 overflow-hidden rounded bg-fd-muted" aria-hidden="true">
        <div className="absolute inset-x-0 bottom-0 h-3 bg-fd-foreground/20" />
        <div className="absolute bottom-3 h-7 w-6 -translate-x-1/2 rounded-b-md bg-fd-primary" style={{ left: `${(100 * cup[i]) / W}%` }} />
        <div className={`absolute top-0 h-9 w-9 -translate-x-1/2 rounded-t-sm border-x-4 border-t-4 ${Math.abs(gap[i]) <= OPENING ? 'border-emerald-600' : 'border-red-600'}`} style={{ left: `${Math.min(98, (100 * hand[i]) / W)}%` }} />
      </div>
      <p className="m-0 mt-3 text-xs text-fd-muted-foreground">Distance between hand and cup, over time. Grey strip: the gripper closes here.</p>
      <svg viewBox="0 0 360 120" className="mt-1 w-full rounded border border-fd-border" role="img" aria-label={`Distance between hand and cup. Largest miss while closing: ${worst.toFixed(1)} cm`}>
        <rect x={(GRIP[0] / END) * 360} width={((GRIP[1] - GRIP[0]) / END) * 360} y={0} height={120} className="fill-fd-foreground/10" />
        <rect x={0} width={360} y={60 - OPENING * 2.5} height={OPENING * 5} className="fill-emerald-600/40" />
        <polyline points={gap.map((g, k) => `${((k * 0.01) / END) * 360},${y(g).toFixed(1)}`).join(' ')} fill="none" strokeWidth={2} className="stroke-fd-primary" />
        <line x1={(t / END) * 360} x2={(t / END) * 360} y1={0} y2={120} strokeWidth={1} className="stroke-fd-foreground/50" />
      </svg>
      <div className="mt-2 flex items-center gap-3">
        <button type="button" className="rounded border border-fd-border bg-fd-background px-3 py-1 font-medium" onClick={() => { if (playing) { setPlaying(false); return; } setT(0); setPlaying(true); }}>{playing ? 'Pause' : 'Play'}</button>
        <span className="ml-auto tabular-nums">{t.toFixed(1)} s, {Math.abs(gap[i]).toFixed(1)} cm apart</span>
      </div>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2"><strong>{verdict[0]}</strong> {verdict[1]}</p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">A small simulation in one direction: the belt runs at 12 cm per second, the hand moves at up to 80, and the gripper forgives 1 cm. A real arm also has weight.</p>
    </figure>
  );
}
