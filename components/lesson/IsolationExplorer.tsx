'use client';

import { useId, useMemo, useState } from 'react';
import { ISO_POINTS } from '@/lib/unsupervised-data';
import { isolatePoint, isolationForest } from '@/lib/isolation';

const SIZE = 300;
const PAD = 8;
const px = (x: number) => PAD + (x / 10) * (SIZE - 2 * PAD);
const py = (y: number) => PAD + ((10 - y) / 10) * (SIZE - 2 * PAD);
const BOUNDS: [number, number, number, number] = [0, 0, 10, 10];
const CHOICES: [number, string][] = [
  [0, 'A typical point'],
  [12, 'Another typical point'],
  [70, 'Unusual point 1 (top right)'],
  [71, 'Unusual point 2 (bottom left)'],
  [72, 'Unusual point 3 (bottom right)'],
  [73, 'Unusual point 4 (top)'],
];

export function IsolationExplorer() {
  const id = useId();
  const [target, setTarget] = useState(70);
  const [seed, setSeed] = useState(1);
  const [showScores, setShowScores] = useState(false);
  const forest = useMemo(() => isolationForest(ISO_POINTS, 200, 256, 7), []);
  const cuts = isolatePoint(ISO_POINTS, target, seed, BOUNDS);
  const avg = useMemo(() => {
    let t = 0;
    for (let s = 1; s <= 200; s++) t += isolatePoint(ISO_POINTS, target, s, BOUNDS).length;
    return t / 200;
  }, [target]);
  const score = forest.scores[target];
  const last = cuts.length ? cuts[cuts.length - 1] : null;
  // The final box that holds only the target point.
  const box = (() => {
    if (!last) return BOUNDS;
    const b = [...last.box] as [number, number, number, number];
    const x = ISO_POINTS[target];
    if (last.f === 0) return (x[0] < last.split ? [b[0], b[1], last.split, b[3]] : [last.split, b[1], b[2], b[3]]) as typeof b;
    return (x[1] < last.split ? [b[0], b[1], b[2], last.split] : [b[0], last.split, b[2], b[3]]) as typeof b;
  })();
  const unusual = target >= 70;

  const note = `This random tree needed ${cuts.length} cut${cuts.length === 1 ? '' : 's'} to isolate the point; over 200 random trees it needs ${avg.toFixed(1)} on average. ${
    unusual
      ? 'Unusual points sit alone in empty space, so a few random cuts are enough. Anomaly score '
      : 'A typical point sits among many neighbours, so it takes many cuts to separate it. Anomaly score '
  }${score.toFixed(2)} (close to 1 means anomalous; around 0.5 or below is normal).`;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">
        An isolation forest cuts the space at random, again and again, until a point is alone. Pick a point and draw
        random trees: unusual points are isolated in far fewer cuts.
      </p>
      <div className="mt-3 grid gap-4 sm:grid-cols-[minmax(0,20rem)_1fr]">
        <div>
          <svg viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={`Random cuts isolating the chosen point in ${cuts.length} steps`} className="w-full rounded border border-fd-border bg-fd-background">
            <rect x={px(box[0])} y={py(box[3])} width={px(box[2]) - px(box[0])} height={py(box[1]) - py(box[3])} fill="var(--color-fd-primary)" fillOpacity={0.12} />
            {cuts.map((cut, k) => {
              const [x0, y0, x1, y1] = cut.box;
              return cut.f === 0 ? (
                <line key={k} x1={px(cut.split)} x2={px(cut.split)} y1={py(y0)} y2={py(y1)} stroke="var(--color-fd-foreground)" strokeOpacity={0.35 + (0.6 * (k + 1)) / cuts.length} />
              ) : (
                <line key={k} y1={py(cut.split)} y2={py(cut.split)} x1={px(x0)} x2={px(x1)} stroke="var(--color-fd-foreground)" strokeOpacity={0.35 + (0.6 * (k + 1)) / cuts.length} />
              );
            })}
            {ISO_POINTS.map(([x, y], i) => {
              const s = forest.scores[i];
              const fill = showScores ? `hsl(${Math.round(120 - Math.min(1, Math.max(0, (s - 0.35) / 0.4)) * 120)} 70% 45%)` : 'var(--color-fd-muted-foreground)';
              return <circle key={i} cx={px(x)} cy={py(y)} r={i === target ? 5 : 3} fill={i === target ? 'var(--color-fd-primary)' : fill} stroke={i === target ? 'var(--color-fd-foreground)' : 'none'} />;
            })}
          </svg>
          <label className="mt-3 flex items-center gap-2 text-sm">
            <input type="checkbox" checked={showScores} onChange={(e) => setShowScores(e.currentTarget.checked)} className="accent-fd-primary" />
            <span>Colour every point by its anomaly score (green normal, red anomalous)</span>
          </label>
        </div>
        <div className="min-w-0 text-sm">
          <label htmlFor={`${id}-t`} className="flex items-center gap-2">
            <span>Point</span>
            <select id={`${id}-t`} value={target} onChange={(e) => setTarget(Number(e.currentTarget.value))} className="rounded border border-fd-border bg-fd-background px-2 py-1">
              {CHOICES.map(([i, label]) => (
                <option key={i} value={i}>{label}</option>
              ))}
            </select>
          </label>
          <button type="button" onClick={() => setSeed((s) => s + 1)} className="mt-3 rounded border border-fd-border px-3 py-1 hover:bg-fd-accent">
            Draw another random tree
          </button>
          <dl className="m-0 mt-3 grid grid-cols-2 gap-3 font-mono tabular-nums">
            <div>
              <dt className="font-sans text-xs text-fd-muted-foreground">Cuts in this tree</dt>
              <dd className="m-0 text-base" data-testid="cuts">{cuts.length}</dd>
            </div>
            <div>
              <dt className="font-sans text-xs text-fd-muted-foreground">Average over 200 trees</dt>
              <dd className="m-0 text-base" data-testid="avg">{avg.toFixed(1)}</dd>
            </div>
            <div>
              <dt className="font-sans text-xs text-fd-muted-foreground">Anomaly score</dt>
              <dd className="m-0 text-base" data-testid="score">{score.toFixed(2)}</dd>
            </div>
          </dl>
        </div>
      </div>
      <figcaption role="status" aria-live="polite" className="mt-3 text-sm">
        {note}
      </figcaption>
    </figure>
  );
}
