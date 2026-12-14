'use client';

import { useId, useMemo, useState } from 'react';
import { accuracy, fit, meanLogLoss, meanSquaredError, newtonStep, objective, pointLoss, sigmoid, type Params } from '@/lib/logistic';

// Hours studied, and whether each student passed (1) or failed (0).
const DATA = {
  overlap: { fail: [0.5, 1.2, 1.8, 2.5, 3.1, 3.6, 4.6, 5.8], pass: [3.3, 4.2, 5.2, 6.1, 6.8, 7.5, 8.4, 9.2] },
  separable: { fail: [0.5, 1.2, 1.8, 2.5, 3.1, 3.6, 4.2], pass: [5.2, 5.8, 6.1, 6.8, 7.5, 8.4, 9.2] },
} as const;
type DataKey = keyof typeof DATA;

const LAMBDAS = [0, 0.01, 0.1];
const W_MAX = 6;
const W = 320;
const H = 190;
const sx = (x: number) => 14 + (x / 10) * (W - 28);
const sy = (p: number) => 14 + (1 - p) * (H - 40);
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

const btn =
  'rounded-md border border-fd-foreground/25 px-3 py-1.5 text-sm hover:bg-fd-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring';

/** The widget keeps (steepness, midpoint); the model uses (w, b) with b = -w * midpoint. */
const toParams = (w: number, m: number): Params => ({ w, b: -w * m });

export function LogisticExplorer() {
  const id = useId();
  const [dataKey, setDataKey] = useState<DataKey>('overlap');
  const [w, setW] = useState(1);
  const [mid, setMid] = useState(5);
  const [li, setLi] = useState(0);
  const [steps, setSteps] = useState(0);
  const lambda = LAMBDAS[li];

  const { xs, ys } = useMemo(() => {
    const d = DATA[dataKey];
    return { xs: [...d.fail, ...d.pass], ys: [...d.fail.map(() => 0), ...d.pass.map(() => 1)] };
  }, [dataKey]);

  const p = toParams(w, mid);
  const loss = meanLogLoss(p, xs, ys);
  const mse = meanSquaredError(p, xs, ys);
  const acc = accuracy(p, xs, ys);
  const losses = xs.map((x, i) => pointLoss(p, x, ys[i]));
  const worst = losses.indexOf(Math.max(...losses));

  const setFromParams = (q: Params) => {
    const nw = Math.min(q.w, 60);
    setW(nw);
    if (Math.abs(nw) > 1e-6) setMid(-q.b / q.w);
  };

  const curve = Array.from({ length: 121 }, (_, i) => {
    const x = (i / 120) * 10;
    return `${i ? 'L' : 'M'}${sx(x).toFixed(1)},${sy(sigmoid(p.w * x + p.b)).toFixed(1)}`;
  }).join('');

  let note: string;
  if (dataKey === 'separable' && lambda === 0 && steps > 0) {
    note = `The two groups do not overlap, so a steeper curve always lowers the loss. After ${steps} training step${steps === 1 ? '' : 's'} the steepness is ${w.toFixed(1)} and the loss is ${loss < 1e-4 ? loss.toExponential(1) : loss.toFixed(4)}; every further step makes both more extreme. Without a penalty there is no best answer. Pick an L2 penalty and train again: the curve settles.`;
  } else {
    const wp = sigmoid(p.w * xs[worst] + p.b);
    const pTrue = ys[worst] === 1 ? wp : 1 - wp;
    const sq = (1 - pTrue) ** 2;
    note = `The costliest point is the student who studied ${xs[worst]} hours and ${ys[worst] ? 'passed' : 'failed'}, but gets only ${(pTrue * 100).toFixed(0)}% for that outcome. Log loss charges it ${losses[worst].toFixed(2)}, ${Math.round((losses[worst] / (loss * xs.length)) * 100)}% of the total. Squared error would charge it ${sq.toFixed(2)}, and never more than 1, however confident the mistake.`;
  }

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">
        Hours studied against passing (top row) or failing (bottom row). The curve is the model&apos;s probability of
        passing. Each thin line is a point&apos;s error, thicker when its log loss is larger. Move the curve yourself, or
        press Train.
      </p>

      <div className="mt-3 grid gap-4 sm:grid-cols-[minmax(0,22rem)_1fr]">
        <div>
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Sigmoid curve with steepness ${w.toFixed(2)} and midpoint ${mid.toFixed(1)} hours`} className="w-full rounded border border-fd-border bg-fd-background">
            {[0, 0.5, 1].map((t) => (
              <g key={t}>
                <line x1={sx(0)} y1={sy(t)} x2={sx(10)} y2={sy(t)} stroke="var(--color-fd-border)" strokeWidth={0.6} strokeDasharray={t === 0.5 ? '3 3' : undefined} />
                <text x={sx(0) - 2} y={sy(t) - 3} fontSize={8} fill="var(--color-fd-muted-foreground)">
                  {t}
                </text>
              </g>
            ))}
            {[0, 2, 4, 6, 8, 10].map((t) => (
              <text key={t} x={sx(t)} y={H - 6} fontSize={8} textAnchor="middle" fill="var(--color-fd-muted-foreground)">
                {t} h
              </text>
            ))}
            {mid >= 0 && mid <= 10 && w > 0 && (
              <line x1={sx(mid)} y1={sy(1) - 6} x2={sx(mid)} y2={sy(0) + 6} stroke="var(--color-fd-muted-foreground)" strokeDasharray="2 3" strokeWidth={1} />
            )}
            {xs.map((x, i) => (
              <line
                key={`e${i}`}
                x1={sx(x)}
                y1={sy(ys[i])}
                x2={sx(x)}
                y2={sy(sigmoid(p.w * x + p.b))}
                stroke={i === worst ? 'var(--color-fd-primary)' : 'var(--color-fd-muted-foreground)'}
                strokeWidth={clamp(0.6 + losses[i] * 2, 0.6, 6)}
                strokeOpacity={0.6}
              />
            ))}
            <path d={curve} fill="none" stroke="var(--color-done)" strokeWidth={2} />
            {xs.map((x, i) => (
              <circle
                key={`p${i}`}
                cx={sx(x)}
                cy={sy(ys[i])}
                r={4.5}
                fill={ys[i] ? 'var(--color-fd-foreground)' : 'var(--color-fd-background)'}
                stroke={i === worst ? 'var(--color-fd-primary)' : 'var(--color-fd-foreground)'}
                strokeWidth={i === worst ? 2.5 : 1.3}
              />
            ))}
          </svg>

          <label htmlFor={`${id}-w`} className="mt-3 flex items-center gap-2 text-sm">
            <span className="w-24">Steepness w</span>
            <input
              id={`${id}-w`}
              type="range"
              min={0}
              max={W_MAX}
              step={0.05}
              value={clamp(w, 0, W_MAX)}
              onChange={(e) => setW(Number(e.currentTarget.value))}
              className="min-w-0 flex-1 accent-fd-primary"
            />
            <span className="w-12 text-right font-mono tabular-nums" data-testid="w">
              {w.toFixed(2)}
            </span>
          </label>
          <label htmlFor={`${id}-m`} className="mt-1 flex items-center gap-2 text-sm">
            <span className="w-24">Midpoint (h)</span>
            <input
              id={`${id}-m`}
              type="range"
              min={0}
              max={10}
              step={0.1}
              value={clamp(mid, 0, 10)}
              onChange={(e) => setMid(Number(e.currentTarget.value))}
              className="min-w-0 flex-1 accent-fd-primary"
            />
            <span className="w-12 text-right font-mono tabular-nums">{mid.toFixed(2)}</span>
          </label>
          {w > W_MAX && <p className="m-0 mt-1 text-xs text-fd-muted-foreground">The steepness is past the end of the slider.</p>}
        </div>

        <div className="min-w-0">
          <dl className="m-0 grid grid-cols-3 gap-3 font-mono text-sm tabular-nums">
            <div>
              <dt className="font-sans text-xs text-fd-muted-foreground">Log loss</dt>
              <dd className="m-0 text-base" data-testid="logloss">
                {loss.toFixed(3)}
              </dd>
            </div>
            <div>
              <dt className="font-sans text-xs text-fd-muted-foreground">Squared error</dt>
              <dd className="m-0 text-base" data-testid="mse">
                {mse.toFixed(3)}
              </dd>
            </div>
            <div>
              <dt className="font-sans text-xs text-fd-muted-foreground">Accuracy at 0.5</dt>
              <dd className="m-0 text-base" data-testid="acc">
                {Math.round(acc * 100)}%
              </dd>
            </div>
          </dl>
          <p className="m-0 mt-2 text-xs text-fd-muted-foreground">
            The model: p = σ(w·(hours − midpoint)). The dashed vertical line is the decision boundary, where p = 0.5.
          </p>

          <div className="mt-3 flex flex-col gap-2 text-sm">
            <label htmlFor={`${id}-d`} className="flex items-center gap-2">
              <span className="w-24">Data</span>
              <select
                id={`${id}-d`}
                value={dataKey}
                onChange={(e) => {
                  setDataKey(e.currentTarget.value as DataKey);
                  setSteps(0);
                }}
                className="rounded border border-fd-border bg-fd-background px-2 py-1"
              >
                <option value="overlap">Groups overlap</option>
                <option value="separable">Groups do not overlap</option>
              </select>
            </label>
            <label htmlFor={`${id}-l`} className="flex items-center gap-2">
              <span className="w-24">L2 penalty λ</span>
              <select id={`${id}-l`} value={li} onChange={(e) => setLi(Number(e.currentTarget.value))} className="rounded border border-fd-border bg-fd-background px-2 py-1">
                {LAMBDAS.map((l, i) => (
                  <option key={l} value={i}>
                    {l === 0 ? 'none' : l}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              className={btn}
              onClick={() => {
                setFromParams(newtonStep(p, xs, ys, lambda));
                setSteps((s) => s + 1);
              }}
            >
              Train one step
            </button>
            <button
              type="button"
              className={btn}
              onClick={() => {
                const q = fit(xs, ys, lambda, p, lambda === 0 && dataKey === 'separable' ? 8 : 50);
                setFromParams(q);
                setSteps((s) => s + (lambda === 0 && dataKey === 'separable' ? 8 : 1));
              }}
            >
              {lambda === 0 && dataKey === 'separable' ? 'Train 8 steps' : 'Train to the end'}
            </button>
            <button
              type="button"
              className={btn}
              onClick={() => {
                setW(1);
                setMid(5);
                setSteps(0);
              }}
            >
              Start again
            </button>
          </div>
          <p className="m-0 mt-2 text-xs text-fd-muted-foreground" data-testid="objective">
            Training minimises log loss{lambda > 0 ? ` + ${lambda}/2 · w²` : ''}: now {objective(p, xs, ys, lambda).toFixed(4)}.
          </p>
        </div>
      </div>
      <figcaption role="status" aria-live="polite" className="mt-3 text-sm">
        {note}
      </figcaption>
    </figure>
  );
}
