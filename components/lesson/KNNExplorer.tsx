'use client';

import { useId, useMemo, useState } from 'react';
import { MOONS_TEST, MOONS_TRAIN } from '@/lib/moons-data';
import { knnAccuracy, knnPredict } from '@/lib/knn';

const SIZE = 300;
const PAD = 6;
const S = (SIZE - 2 * PAD) / 10;
const px = (x: number) => PAD + x * S;
const py = (y: number) => PAD + (10 - y) * S;
const GRID = 40;
const STRETCH = 20;
const COLORS = ['var(--color-fd-primary)', 'var(--color-done)'];

export function KNNExplorer() {
  const id = useId();
  const [k, setK] = useState(1);
  const [stretched, setStretched] = useState(false);
  const [showTest, setShowTest] = useState(false);
  const stretch = stretched ? STRETCH : 1;

  const cells = useMemo(() => {
    const out: { x: number; y: number; c: number }[] = [];
    for (let i = 0; i < GRID; i++)
      for (let j = 0; j < GRID; j++) {
        const x = ((i + 0.5) / GRID) * 10;
        const y = ((j + 0.5) / GRID) * 10;
        out.push({ x: i, y: j, c: knnPredict(MOONS_TRAIN, k, x, y, stretch) });
      }
    return out;
  }, [k, stretch]);

  const train = knnAccuracy(MOONS_TRAIN, MOONS_TRAIN, k, stretch);
  const test = knnAccuracy(MOONS_TRAIN, MOONS_TEST, k, stretch);
  const cell = (10 / GRID) * S;

  let note: string;
  if (stretched)
    note = `Feature 2 is now measured in units 20 times larger (think rupees instead of thousands of rupees) and nothing rescales it. Distances are almost entirely about feature 2, so the neighbours are the wrong points: test accuracy is ${(test * 100).toFixed(1)}%. Standardise features before k-NN.`;
  else if (k === 1)
    note = `With k = 1 every training point is its own nearest neighbour, so training accuracy is 100%. But the boundary wraps around every noisy point, and on 400 new points accuracy is ${(test * 100).toFixed(1)}%. Small k means low bias and high variance.`;
  else if (k >= 30)
    note = `With k = ${k}, each vote averages over a large part of the data. The boundary is smooth but starts to cut across the moons: test accuracy ${(test * 100).toFixed(1)}%. Large k means high bias.`;
  else
    note = `k = ${k}: training accuracy ${(train * 100).toFixed(0)}%, test accuracy ${(test * 100).toFixed(1)}%. Try k = 1 and k = 45 to see both ends of the bias–variance trade-off.`;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">
        100 training points from two classes. The shading shows what k-NN predicts at every spot: the majority class of the
        k nearest training points. Change k and watch the boundary.
      </p>
      <div className="mt-3 grid gap-4 sm:grid-cols-[minmax(0,20rem)_1fr]">
        <div>
          <svg viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={`k-NN decision regions with k = ${k}`} className="w-full rounded border border-fd-border bg-fd-background">
            {cells.map((c) => (
              <rect key={`${c.x}-${c.y}`} x={px((c.x / GRID) * 10)} y={py(((c.y + 1) / GRID) * 10)} width={cell} height={cell} shapeRendering="crispEdges" fill={COLORS[c.c]} fillOpacity={0.16} />
            ))}
            {showTest &&
              MOONS_TEST.map((r, i) => (
                <circle key={`t${i}`} cx={px(r[0])} cy={py(r[1])} r={2} fill="none" stroke={COLORS[r[2]]} strokeWidth={1} />
              ))}
            {MOONS_TRAIN.map((r, i) => (
              <circle key={`p${i}`} cx={px(r[0])} cy={py(r[1])} r={3.4} fill={COLORS[r[2]]} stroke="var(--color-fd-foreground)" strokeWidth={0.6} />
            ))}
          </svg>
          <label htmlFor={`${id}-k`} className="mt-3 flex items-center gap-2 text-sm">
            <span className="w-24">Neighbours k</span>
            <input id={`${id}-k`} type="range" min={1} max={45} value={k} onChange={(e) => setK(Number(e.currentTarget.value))} className="min-w-0 flex-1 accent-fd-primary" />
            <span className="w-10 text-right font-mono tabular-nums" data-testid="k">
              {k}
            </span>
          </label>
        </div>
        <div className="min-w-0">
          <dl className="m-0 grid grid-cols-2 gap-3 font-mono text-sm tabular-nums">
            <div>
              <dt className="font-sans text-xs text-fd-muted-foreground">Training accuracy</dt>
              <dd className="m-0 text-base" data-testid="train-acc">
                {(train * 100).toFixed(1)}%
              </dd>
            </div>
            <div>
              <dt className="font-sans text-xs text-fd-muted-foreground">Test accuracy (400 new points)</dt>
              <dd className="m-0 text-base" data-testid="test-acc">
                {(test * 100).toFixed(1)}%
              </dd>
            </div>
          </dl>
          <div className="mt-3 flex flex-col gap-1 text-sm">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={showTest} onChange={(e) => setShowTest(e.currentTarget.checked)} className="accent-fd-primary" />
              <span>Show the test points (hollow)</span>
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={stretched} onChange={(e) => setStretched(e.currentTarget.checked)} className="accent-fd-primary" />
              <span>Measure feature 2 in 20× larger units, unscaled</span>
            </label>
          </div>
          <p className="m-0 mt-3 text-xs text-fd-muted-foreground">
            Horizontal axis: feature 1. Vertical axis: feature 2. Same data as the decision-tree widget in lesson 3.4.
          </p>
        </div>
      </div>
      <figcaption role="status" aria-live="polite" className="mt-3 text-sm">
        {note}
      </figcaption>
    </figure>
  );
}
