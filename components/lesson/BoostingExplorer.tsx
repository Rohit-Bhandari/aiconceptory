'use client';

import { useId, useMemo, useState } from 'react';
import { BOOST_TEST, BOOST_TRAIN } from '@/lib/boost-data';
import { boosterPredict, fitBooster, fitTree, mseByRound, treePredict } from '@/lib/boosting';

const MAX_ROUNDS = 200;
const W = 480;
const H_TOP = 230;
const H_RES = 130;
const PAD = 8;
const X_MIN = 0;
const X_MAX = 10;
const Y_MIN = -3.5;
const Y_MAX = 7;
const R_MAX = 4.5;
const px = (x: number) => PAD + ((x - X_MIN) / (X_MAX - X_MIN)) * (W - 2 * PAD);
const py = (y: number) => PAD + ((Y_MAX - y) / (Y_MAX - Y_MIN)) * (H_TOP - 2 * PAD);
const ry = (r: number) => H_RES / 2 - (r / R_MAX) * (H_RES / 2 - PAD);
const GRID = Array.from({ length: 241 }, (_, i) => X_MIN + (i / 240) * (X_MAX - X_MIN));
const XS = BOOST_TRAIN.map((p) => p[0]);

// Chart of MSE against rounds.
const CW = 240;
const CH = 120;
const MSE_MAX = 4.5;
const cx = (r: number) => 4 + (r / MAX_ROUNDS) * (CW - 8);
const cy = (m: number) => 4 + (1 - Math.min(m, MSE_MAX) / MSE_MAX) * (CH - 8);

const fmt = (v: number) => (Math.abs(v) < 0.0005 ? '0.000' : v.toFixed(3));

export function BoostingExplorer() {
  const id = useId();
  const [rounds, setRounds] = useState(0);
  const [lr, setLr] = useState(0.1);
  const [depth, setDepth] = useState(2);

  const model = useMemo(() => {
    const b = fitBooster(BOOST_TRAIN, MAX_ROUNDS, lr, depth);
    const train = mseByRound(b, BOOST_TRAIN);
    const test = mseByRound(b, BOOST_TEST);
    const best = test.indexOf(Math.min(...test));
    return { b, train, test, best };
  }, [lr, depth]);

  const curve = GRID.map((x) => `${px(x).toFixed(1)},${py(boosterPredict(model.b, x, rounds)).toFixed(1)}`).join(' ');
  const residuals = BOOST_TRAIN.map(([x, y]) => y - boosterPredict(model.b, x, rounds));
  const nextTree = fitTree(XS, residuals, depth);
  const nextCurve = GRID.map((x) => `${px(x).toFixed(1)},${ry(treePredict(nextTree, x)).toFixed(1)}`).join(' ');
  const trainPath = model.train.map((m, r) => `${cx(r).toFixed(1)},${cy(m).toFixed(1)}`).join(' ');
  const testPath = model.test.map((m, r) => `${cx(r).toFixed(1)},${cy(m).toFixed(1)}`).join(' ');

  const step = (k: number) => setRounds((r) => Math.min(MAX_ROUNDS, r + k));

  let note: string;
  if (rounds === 0)
    note = `Round 0: the model predicts the average, ${model.b.init.toFixed(2)}, everywhere. The lower panel shows what it gets wrong for each training point (the residuals). The dashed line is the next tree, fitted to those residuals. Add a tree.`;
  else if (rounds > model.best + 15)
    note = `After ${rounds} trees the training error keeps falling (${fmt(model.train[rounds])}), but the test error has been rising since its lowest point after ${model.best} trees (${model.test[model.best].toFixed(3)}). The trees are now fitting noise. Early stopping would keep the first ${model.best}.`;
  else
    note = `After ${rounds} tree${rounds === 1 ? '' : 's'}: each one fitted the residuals left by the trees before it, and was added at ${lr === 1 ? 'full strength' : `${lr} times its size`}. The residuals shrink and the dashed tree gets flatter as there is less left to fix.`;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">
        Sixty noisy points around a wavy curve. Gradient boosting starts from the average, then adds small trees one at a time,
        each fitted to the errors still left. Step through the rounds, then try a bigger learning rate or deeper trees.
      </p>
      <div className="mt-3 grid gap-4 lg:grid-cols-[minmax(0,30rem)_1fr]">
        <div className="min-w-0">
          <svg viewBox={`0 0 ${W} ${H_TOP}`} role="img" aria-label={`Training points and the boosted model after ${rounds} trees`} className="w-full rounded border border-fd-border bg-fd-background">
            <line x1={PAD} x2={W - PAD} y1={py(0)} y2={py(0)} stroke="var(--color-fd-border)" />
            {BOOST_TRAIN.map(([x, y], i) => (
              <circle key={i} cx={px(x)} cy={py(y)} r={3} fill="var(--color-fd-muted-foreground)" fillOpacity={0.7} />
            ))}
            <polyline points={curve} fill="none" stroke="var(--color-fd-primary)" strokeWidth={2.2} />
          </svg>
          <p className="m-0 mt-2 text-xs text-fd-muted-foreground">Residuals (actual − prediction) and the next tree fitted to them</p>
          <svg viewBox={`0 0 ${W} ${H_RES}`} role="img" aria-label="Residuals of the current model and the next tree" className="mt-1 w-full rounded border border-fd-border bg-fd-background">
            <line x1={PAD} x2={W - PAD} y1={ry(0)} y2={ry(0)} stroke="var(--color-fd-border)" />
            {BOOST_TRAIN.map(([x], i) => (
              <line key={i} x1={px(x)} x2={px(x)} y1={ry(0)} y2={ry(Math.max(-R_MAX, Math.min(R_MAX, residuals[i])))} stroke="var(--color-fd-muted-foreground)" strokeOpacity={0.6} />
            ))}
            <polyline points={nextCurve} fill="none" stroke="var(--color-fd-foreground)" strokeWidth={1.6} strokeDasharray="5 3" />
          </svg>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
            <button type="button" onClick={() => step(1)} disabled={rounds >= MAX_ROUNDS} className="rounded border border-fd-border px-3 py-1 hover:bg-fd-accent disabled:opacity-50">
              Add 1 tree
            </button>
            <button type="button" onClick={() => step(10)} disabled={rounds >= MAX_ROUNDS} className="rounded border border-fd-border px-3 py-1 hover:bg-fd-accent disabled:opacity-50">
              Add 10 trees
            </button>
            <button type="button" onClick={() => setRounds(0)} className="rounded border border-fd-border px-3 py-1 hover:bg-fd-accent">
              Reset
            </button>
          </div>
          <label htmlFor={`${id}-r`} className="mt-3 flex items-center gap-2 text-sm">
            <span className="w-24">Trees</span>
            <input id={`${id}-r`} type="range" min={0} max={MAX_ROUNDS} value={rounds} onChange={(e) => setRounds(Number(e.currentTarget.value))} className="min-w-0 flex-1 accent-fd-primary" />
            <span className="w-10 text-right font-mono tabular-nums" data-testid="rounds">
              {rounds}
            </span>
          </label>
          <div className="mt-2 flex flex-wrap gap-4 text-sm">
            <label htmlFor={`${id}-lr`} className="flex items-center gap-2">
              <span>Learning rate</span>
              <select id={`${id}-lr`} value={lr} onChange={(e) => setLr(Number(e.currentTarget.value))} className="rounded border border-fd-border bg-fd-background px-2 py-1">
                <option value={1}>1.0</option>
                <option value={0.3}>0.3</option>
                <option value={0.1}>0.1</option>
              </select>
            </label>
            <label htmlFor={`${id}-d`} className="flex items-center gap-2">
              <span>Tree depth</span>
              <select id={`${id}-d`} value={depth} onChange={(e) => setDepth(Number(e.currentTarget.value))} className="rounded border border-fd-border bg-fd-background px-2 py-1">
                <option value={1}>1 (stumps)</option>
                <option value={2}>2</option>
                <option value={3}>3</option>
              </select>
            </label>
          </div>
        </div>
        <div className="min-w-0">
          <dl className="m-0 grid grid-cols-2 gap-3 font-mono text-sm tabular-nums">
            <div>
              <dt className="font-sans text-xs text-fd-muted-foreground">Training error (MSE)</dt>
              <dd className="m-0 text-base" data-testid="train-mse">
                {fmt(model.train[rounds])}
              </dd>
            </div>
            <div>
              <dt className="font-sans text-xs text-fd-muted-foreground">Test error (400 new points)</dt>
              <dd className="m-0 text-base" data-testid="test-mse">
                {fmt(model.test[rounds])}
              </dd>
            </div>
            <div className="col-span-2">
              <dt className="font-sans text-xs text-fd-muted-foreground">Lowest test error</dt>
              <dd className="m-0" data-testid="best">
                {model.test[model.best].toFixed(3)} after {model.best} trees
              </dd>
            </div>
          </dl>
          <svg viewBox={`0 0 ${CW} ${CH}`} role="img" aria-label="Training and test error against the number of trees" className="mt-3 w-full max-w-sm rounded border border-fd-border bg-fd-background">
            <polyline points={trainPath} fill="none" stroke="var(--color-fd-muted-foreground)" strokeWidth={1.4} strokeDasharray="4 3" />
            <polyline points={testPath} fill="none" stroke="var(--color-fd-foreground)" strokeWidth={1.6} />
            <line x1={cx(rounds)} x2={cx(rounds)} y1={4} y2={CH - 4} stroke="var(--color-fd-primary)" strokeWidth={1.4} />
            <circle cx={cx(model.best)} cy={cy(model.test[model.best])} r={3} fill="var(--color-fd-foreground)" />
          </svg>
          <p className="m-0 mt-1 text-xs text-fd-muted-foreground">
            Error against number of trees: solid is test, dashed is training. The dot marks the lowest test error; the
            vertical line is where you are. The noise in the data puts a floor of about 0.58 under the test error.
          </p>
        </div>
      </div>
      <figcaption role="status" aria-live="polite" className="mt-3 text-sm">
        {note}
      </figcaption>
    </figure>
  );
}
