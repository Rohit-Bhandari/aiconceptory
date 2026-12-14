'use client';

import { useId, useState } from 'react';
import { centralDiff, forwardDiff, FUNCTIONS, type FnName } from '@/lib/derivatives';
import { fmt } from '@/lib/linalg2d';

const W = 320;
const H = 220;
const PAD = 16;
const X_MIN = -3;
const X_MAX = 3;
const STEPS = [1, 0.5, 0.1, 0.01, 0.001];

const pill = (on: boolean) =>
  `rounded-md border px-3 py-1.5 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring ${
    on ? 'border-fd-foreground bg-fd-accent font-medium' : 'border-fd-foreground/25 hover:bg-fd-accent'
  }`;

export function SlopeExplorer() {
  const id = useId();
  const [name, setName] = useState<FnName>('cubic');
  const [x, setX] = useState(1.2);
  const [h, setH] = useState(0.5);
  const fn = FUNCTIONS[name];
  const [yMin, yMax] = fn.yRange;

  const px = (v: number) => PAD + ((v - X_MIN) / (X_MAX - X_MIN)) * (W - 2 * PAD);
  const py = (v: number) => H - PAD - ((v - yMin) / (yMax - yMin)) * (H - 2 * PAD);

  const curve = Array.from({ length: 241 }, (_, i) => {
    const t = X_MIN + (i / 240) * (X_MAX - X_MIN);
    return `${px(t).toFixed(2)},${py(fn.f(t)).toFixed(2)}`;
  }).join(' ');

  const y0 = fn.f(x);
  const exact = fn.df(x);
  const central = centralDiff(fn.f, x, h);
  const forward = forwardDiff(fn.f, x, h);

  // A straight line through (x, y) with the given slope, drawn across the whole plot.
  const line = (slope: number, through: [number, number]) => ({
    x1: px(X_MIN),
    y1: py(through[1] + slope * (X_MIN - through[0])),
    x2: px(X_MAX),
    y2: py(through[1] + slope * (X_MAX - through[0])),
  });

  let note: string;
  if (exact === null)
    note =
      'ReLU has a corner at 0, so there is no single slope there. The estimate averages the slopes on each side. PyTorch simply uses 0 at this point.';
  else if (name === 'sigmoid')
    note = `The sigmoid's slope is never more than 0.25 (at x = 0). Chain ten of them and the gradient shrinks by at least 0.25¹⁰, about one in a million: the vanishing gradient problem.`;
  else if (Math.abs(exact) < 1e-9) note = 'The slope is 0: the curve is flat here, at a peak, a dip or a flat spot.';
  else
    note = `The slope is ${exact > 0 ? 'positive: nudging x up pushes f up' : 'negative: nudging x up pushes f down'}. Shrink h and watch both estimates close in on the exact value, the central one much faster.`;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">
        The <span className="font-semibold text-fd-primary">solid line</span> is the tangent, whose slope is the exact
        derivative. The <span className="font-semibold text-done">dashed line</span> joins two points h either side of x:
        its slope is the estimate a computer can get by just evaluating f.
      </p>

      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Function">
        {Object.values(FUNCTIONS).map((f) => (
          <button key={f.name} type="button" aria-pressed={f.name === name} className={pill(f.name === name)} onClick={() => setName(f.name)}>
            {f.label}
          </button>
        ))}
      </div>

      <div className="mt-3 grid gap-4 sm:grid-cols-[minmax(0,22rem)_1fr]">
        <div>
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Graph of ${fn.label} with its tangent at x = ${fmt(x)}`} className="w-full rounded-md border border-fd-border bg-fd-background">
            <clipPath id={`${id}-clip`}>
              <rect x={PAD} y={PAD} width={W - 2 * PAD} height={H - 2 * PAD} />
            </clipPath>
            <g stroke="var(--color-fd-muted-foreground)" strokeWidth={0.8}>
              {yMin < 0 && yMax > 0 && <line x1={PAD} y1={py(0)} x2={W - PAD} y2={py(0)} />}
              <line x1={px(0)} y1={PAD} x2={px(0)} y2={H - PAD} />
            </g>
            <g clipPath={`url(#${id}-clip)`}>
              <polyline points={curve} fill="none" stroke="var(--color-fd-foreground)" strokeWidth={2} />
              {exact !== null && <line {...line(exact, [x, y0])} stroke="var(--color-fd-primary)" strokeWidth={2} />}
              <line {...line(central, [x - h, fn.f(x - h)])} stroke="var(--color-done)" strokeWidth={2} strokeDasharray="6 4" />
            </g>
            {h >= 0.1 && (
              <>
                <circle cx={px(x - h)} cy={py(fn.f(x - h))} r={3.5} fill="var(--color-done)" />
                <circle cx={px(x + h)} cy={py(fn.f(x + h))} r={3.5} fill="var(--color-done)" />
              </>
            )}
            <circle cx={px(x)} cy={py(y0)} r={4.5} fill="var(--color-fd-primary)" />
          </svg>

          <label htmlFor={`${id}-x`} className="mt-3 block text-sm font-medium">
            x = <span className="font-mono tabular-nums">{fmt(x, 1)}</span>
          </label>
          <input
            id={`${id}-x`}
            type="range"
            min={-2.5}
            max={2.5}
            step={0.1}
            value={x}
            onChange={(e) => setX(Number(e.currentTarget.value))}
            className="mt-1 w-full accent-fd-primary"
          />
          <div className="mt-3 flex flex-wrap items-center gap-2" role="group" aria-label="Step size h">
            <span className="text-sm font-medium">h =</span>
            {STEPS.map((s) => (
              <button key={s} type="button" aria-pressed={s === h} className={pill(s === h)} onClick={() => setH(s)}>
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="min-w-0">
          <dl className="m-0 grid gap-2 font-mono text-sm tabular-nums">
            <div>
              <dt className="font-sans text-xs text-fd-muted-foreground">Exact slope, f′(x) = {fn.dfLabel}</dt>
              <dd className="m-0" data-testid="exact">
                {exact === null ? 'none (a corner)' : fmt(exact, 4)}
              </dd>
            </div>
            <div>
              <dt className="font-sans text-xs text-fd-muted-foreground">Central estimate: (f(x + h) − f(x − h)) ÷ 2h</dt>
              <dd className="m-0">
                <span data-testid="central">{fmt(central, 4)}</span>
                {exact !== null && <span className="text-fd-muted-foreground"> (off by {fmt(Math.abs(central - exact), 4)})</span>}
              </dd>
            </div>
            <div>
              <dt className="font-sans text-xs text-fd-muted-foreground">Forward estimate: (f(x + h) − f(x)) ÷ h</dt>
              <dd className="m-0">
                <span data-testid="forward">{fmt(forward, 4)}</span>
                {exact !== null && <span className="text-fd-muted-foreground"> (off by {fmt(Math.abs(forward - exact), 4)})</span>}
              </dd>
            </div>
          </dl>
          <div className="mt-3 flex flex-wrap gap-2">
            {name === 'relu' && (
              <button type="button" className={pill(false)} onClick={() => setX(0)}>
                Go to the corner, x = 0
              </button>
            )}
          </div>
          <figcaption role="status" aria-live="polite" className="mt-3 text-sm">
            {note}
          </figcaption>
        </div>
      </div>
    </figure>
  );
}
