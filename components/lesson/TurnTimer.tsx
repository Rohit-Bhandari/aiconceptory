'use client';

import { useEffect, useState } from 'react';
import { CALLERS, summary, type Setup } from '@/lib/turntimer';

const END = 6500;
const pct = (t: number) => `${(100 * t) / END}%`;

export function TurnTimer() {
  const [s, setS] = useState<Setup>({ wait: 500, meaning: false, early: false });
  const [t, setT] = useState(END);
  const [playing, setPlaying] = useState(false);
  const { r, cuts, gap } = summary(s);
  const change = (x: Partial<Setup>) => { setS({ ...s, ...x }); setPlaying(false); setT(END); };
  useEffect(() => {
    if (!playing) return;
    if (t >= END) { setPlaying(false); return; }
    const id = setTimeout(() => setT((v) => Math.min(END, v + 100)), 100);
    return () => clearTimeout(id);
  }, [playing, t]);

  const sec = (gap / 1000).toFixed(1);
  const verdict = cuts > 1
    ? [`${cuts} of 4 callers are cut off.`, 'Quick, and unbearable. Whoever breathes in has lost their turn.']
    : cuts === 1
      ? gap <= 1000
        ? [`One caller is cut off, and an answer comes after ${sec} seconds.`, s.meaning ? '“Cancel it, please” is a complete sentence. No detector can know that she will change her mind. So the agent must be able to stop talking, and must not cancel at once.' : 'Is that the best one can do?']
        : [`One caller is cut off, and the others wait ${sec} seconds.`, 'Can both be improved at once?']
      : gap > 1000
        ? [`Nobody is cut off. The silence lasts ${sec} seconds.`, 'Long enough for the caller to ask: “Hello? Are you still there?”']
        : ['Nobody is cut off, and the answers are quick.', 'Perfect.'];
  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0">Four people call the hairdresser’s. <strong>When may the voice agent speak?</strong></p>
      <label className="mt-3 block font-medium" htmlFor="tt-w">It waits for {(s.wait / 1000).toFixed(1)} seconds of silence</label>
      <input id="tt-w" type="range" min={200} max={1500} step={100} value={s.wait} onChange={(e) => change({ wait: Number(e.target.value) })} className="mt-1.5 w-full" />
      <label className="mt-1.5 flex items-start gap-1.5"><input type="checkbox" className="mt-1" checked={s.meaning} onChange={(e) => change({ meaning: e.target.checked })} /><span>It listens to whether the sentence sounds finished, and waits longer if not</span></label>
      <label className="mt-1.5 flex items-start gap-1.5"><input type="checkbox" className="mt-1" checked={s.early} onChange={(e) => change({ early: e.target.checked })} /><span>It prepares the answer while it is still waiting</span></label>
      <div className="mt-3 space-y-3">
        {CALLERS.map((c, i) => {
          const x = r[i];
          return (
            <div key={c.id}>
              <div className="flex justify-between gap-2 text-xs"><span>{c.name}</span><span className={x.cut ? 'text-red-700 dark:text-red-400' : 'text-fd-muted-foreground'}>{x.cut ? 'cut off ✗' : `${(x.gap / 1000).toFixed(1)} s of silence`}</span></div>
              <div className="relative mt-0.5 h-9 overflow-hidden rounded bg-fd-muted">
                {c.pieces.map((p) => t > p.from && <div key={p.from} className="absolute top-0 h-4 rounded-sm bg-fd-primary" style={{ left: pct(p.from), width: pct(Math.min(t, p.to) - p.from) }} />)}
                {t > x.heard && <div className={`absolute bottom-0 h-4 rounded-sm ${x.cut ? 'bg-red-600/80' : 'bg-emerald-600/80'}`} style={{ left: pct(x.heard), width: pct(Math.min(t, x.heard + 1000) - x.heard) }} />}
              </div>
              <div className="text-xs text-fd-muted-foreground">{c.pieces.map((p) => p.text).join(' ').replace('… …', '…')}</div>
            </div>
          );
        })}
      </div>
      <div className="mt-3 flex items-center gap-3">
        <button type="button" className="rounded border border-fd-border bg-fd-background px-3 py-1 font-medium" onClick={() => { if (t >= END) setT(0); setPlaying(!playing); }}>{playing ? 'Pause' : 'Play'}</button>
        <span className="text-xs text-fd-muted-foreground">Above: the caller. Below: the agent.</span>
        <span className="ml-auto tabular-nums">{(t / 1000).toFixed(1)} s</span>
      </div>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2"><strong>{verdict[0]}</strong> {verdict[1]}</p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">Assumed: 0.15 s for the last words, 0.35 s for the first sentence of the answer, 0.2 s for the voice. Invented calls. The average only counts callers who were allowed to finish.</p>
    </figure>
  );
}
