'use client';

import { useId, useMemo, useState } from 'react';
import { MOONS_TEST, MOONS_TRAIN } from '@/lib/moons-data';
import { accuracy, bestSplit, countLeaves, forestProba, gini, growForest, growTree, treeProba } from '@/lib/tree';

const SIZE = 300;
const PAD = 6;
const S = (SIZE - 2 * PAD) / 10;
const px = (x: number) => PAD + x * S;
const py = (y: number) => PAD + (10 - y) * S;
const GRID = 50;
const NO_LIMIT = 13;
const N_TREES = 50;
const COLORS = ['var(--color-fd-primary)', 'var(--color-done)'];

const ROOT = (() => {
  const s = bestSplit(MOONS_TRAIN, MOONS_TRAIN.map(() => 1), [0, 1])!;
  const left = MOONS_TRAIN.filter((r) => r[s.feature] <= s.threshold);
  const right = MOONS_TRAIN.filter((r) => r[s.feature] > s.threshold);
  const g = (rows: typeof MOONS_TRAIN) => gini(rows.length, rows.filter((r) => r[2] === 1).length);
  return { ...s, parent: g(MOONS_TRAIN), left: g(left), nLeft: left.length, right: g(right), nRight: right.length };
})();

export function TreeExplorer() {
  const id = useId();
  const [depth, setDepth] = useState(2);
  const [forest, setForest] = useState(false);
  const maxDepth = depth >= NO_LIMIT ? 1000 : depth;

  const model = useMemo(() => {
    if (forest) {
      const trees = growForest(MOONS_TRAIN, N_TREES, maxDepth, 7);
      return { proba: (a: number, b: number) => forestProba(trees, a, b), leaves: trees.reduce((s, t) => s + countLeaves(t), 0) / N_TREES };
    }
    const t = growTree(MOONS_TRAIN, undefined, { maxDepth });
    return { proba: (a: number, b: number) => treeProba(t, a, b), leaves: countLeaves(t) };
  }, [forest, maxDepth]);

  const cells = useMemo(() => {
    const out: { i: number; j: number; p: number }[] = [];
    for (let i = 0; i < GRID; i++)
      for (let j = 0; j < GRID; j++) out.push({ i, j, p: model.proba(((i + 0.5) / GRID) * 10, ((j + 0.5) / GRID) * 10) });
    return out;
  }, [model]);

  const train = accuracy(model.proba, MOONS_TRAIN);
  const test = accuracy(model.proba, MOONS_TEST);
  const cell = (10 / GRID) * S;
  const depthLabel = depth >= NO_LIMIT ? 'none' : String(depth);

  let note: string;
  if (forest)
    note = `${N_TREES} trees, each grown on a bootstrap sample and choosing each split from one random feature, then averaged. Individual trees are noisy, but their errors partly cancel: test accuracy ${(test * 100).toFixed(1)}%. Shading strength shows how strongly the trees agree.`;
  else if (depth >= NO_LIMIT || train === 1)
    note = `Grown until every leaf is pure: training accuracy 100% with ${model.leaves} leaves, each a small box around a few points. On new data it scores ${(test * 100).toFixed(1)}%. A single deep tree memorises noise. Switch on the forest.`;
  else if (depth === 1)
    note = `One question splits the data: is feature ${ROOT.feature + 1} ≤ ${ROOT.threshold.toFixed(2)}? It is the split that lowers the weighted Gini impurity the most. On its own it is too simple: test accuracy ${(test * 100).toFixed(1)}%.`;
  else
    note = `Depth ${depth}: ${model.leaves} leaves, training accuracy ${(train * 100).toFixed(0)}%, test accuracy ${(test * 100).toFixed(1)}%. Each extra level fits the training data better; watch when the test accuracy stops improving.`;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">
        The same two-moons data as the k-NN widget. A decision tree cuts the plane into boxes with straight, axis-aligned
        splits. Grow it deeper, then compare one deep tree with a random forest.
      </p>
      <div className="mt-3 grid gap-4 sm:grid-cols-[minmax(0,20rem)_1fr]">
        <div>
          <svg viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={`${forest ? 'Random forest' : 'Decision tree'} regions, maximum depth ${depthLabel}`} className="w-full rounded border border-fd-border bg-fd-background">
            {cells.map((c) => {
              const cls = c.p > 0.5 ? 1 : 0;
              const strength = forest ? Math.abs(c.p - 0.5) * 2 : 1;
              return (
                <rect key={`${c.i}-${c.j}`} x={px((c.i / GRID) * 10)} y={py(((c.j + 1) / GRID) * 10)} width={cell} height={cell} shapeRendering="crispEdges" fill={COLORS[cls]} fillOpacity={0.05 + 0.15 * strength} />
              );
            })}
            {MOONS_TRAIN.map((r, i) => (
              <circle key={i} cx={px(r[0])} cy={py(r[1])} r={3.4} fill={COLORS[r[2]]} stroke="var(--color-fd-foreground)" strokeWidth={0.6} />
            ))}
          </svg>
          <label htmlFor={`${id}-d`} className="mt-3 flex items-center gap-2 text-sm">
            <span className="w-24">Max depth</span>
            <input id={`${id}-d`} type="range" min={1} max={NO_LIMIT} value={depth} onChange={(e) => setDepth(Number(e.currentTarget.value))} className="min-w-0 flex-1 accent-fd-primary" />
            <span className="w-12 text-right font-mono tabular-nums" data-testid="depth">
              {depthLabel}
            </span>
          </label>
          <div className="mt-2 flex gap-4 text-sm" role="radiogroup" aria-label="Model">
            <label className="flex items-center gap-2">
              <input type="radio" name={`${id}-m`} checked={!forest} onChange={() => setForest(false)} className="accent-fd-primary" />
              <span>One tree</span>
            </label>
            <label className="flex items-center gap-2">
              <input type="radio" name={`${id}-m`} checked={forest} onChange={() => setForest(true)} className="accent-fd-primary" />
              <span>Random forest ({N_TREES} trees)</span>
            </label>
          </div>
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
            <div>
              <dt className="font-sans text-xs text-fd-muted-foreground">{forest ? 'Leaves per tree (average)' : 'Leaves'}</dt>
              <dd className="m-0" data-testid="leaves">
                {forest ? model.leaves.toFixed(1) : model.leaves}
              </dd>
            </div>
          </dl>
          <div className="mt-3 rounded border border-fd-border p-3 text-xs">
            <p className="m-0 font-semibold">How the first split was chosen</p>
            <p className="m-0 mt-1">
              The tree tries every feature and every threshold halfway between neighbouring values, and keeps the one with the
              lowest weighted Gini impurity:
            </p>
            <p className="m-0 mt-1 font-mono" data-testid="root-split">
              feature {ROOT.feature + 1} ≤ {ROOT.threshold.toFixed(2)}: Gini {ROOT.parent.toFixed(3)} → ({ROOT.nLeft}×{ROOT.left.toFixed(3)} + {ROOT.nRight}×
              {ROOT.right.toFixed(3)}) / 100 = {ROOT.impurity.toFixed(3)}
            </p>
          </div>
        </div>
      </div>
      <figcaption role="status" aria-live="polite" className="mt-3 text-sm">
        {note}
      </figcaption>
    </figure>
  );
}
