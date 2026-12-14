'use client';

import { useId, useMemo, useState } from 'react';
import { errorCurve, fitPoly, MAX_DEGREE, mse, predict, TRAIN_X, TRAIN_Y, VAL_X, VAL_Y } from '@/lib/overfit';

const LAMBDAS = [0, 1e-6, 1e-5, 1e-4, 1e-3, 1e-2, 0.1, 1, 10];
const fmtL = (l: number) => (l === 0 ? '0' : l >= 0.1 ? String(l) : `1e${Math.round(Math.log10(l))}`);
const fmtE = (e: number) => (e >= 1000 ? e.toExponential(1) : e.toFixed(3));

const PRESETS = [
  { label: 'Too simple (degree 1)', d: 1, li: 0 },
  { label: 'About right (degree 3)', d: 3, li: 0 },
  { label: 'Too flexible (degree 12)', d: 12, li: 0 },
  { label: 'Degree 12 with ridge', d: 12, li: 3 },
];

const btn =
  'rounded-md border border-fd-foreground/25 px-3 py-1.5 text-sm hover:bg-fd-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring';

// Plot area for the fit: x in [0, 1], y in [-2, 2].
const W = 320;
const H = 200;
const sx = (x: number) => x * W;
const sy = (y: number) => H / 2 - (y / 2) * (H / 2);

export function OverfitExplorer() {
  const id = useId();
  const [degree, setDegree] = useState(3);
  const [li, setLi] = useState(0);
  const lambda = LAMBDAS[li];

  const w = useMemo(() => fitPoly(TRAIN_X, TRAIN_Y, degree, lambda), [degree, lambda]);
  const curve = useMemo(() => errorCurve(lambda), [lambda]);
  const train = mse(w, TRAIN_X, TRAIN_Y);
  const val = mse(w, VAL_X, VAL_Y);
  const best = curve.reduce((a, b) => (b.val < a.val ? b : a));

  const xs = Array.from({ length: 161 }, (_, i) => i / 160);
  const fitPath = xs.map((x, i) => `${i ? 'L' : 'M'}${sx(x).toFixed(1)},${sy(Math.max(-3, Math.min(3, predict(w, x)))).toFixed(1)}`).join('');
  const truePath = xs.map((x, i) => `${i ? 'L' : 'M'}${sx(x).toFixed(1)},${sy(Math.sin(2 * Math.PI * x)).toFixed(1)}`).join('');

  // Error-vs-degree chart, log scale from 0.001 to 100.
  const CW = 260;
  const CH = 150;
  const cx = (d: number) => 24 + (d / MAX_DEGREE) * (CW - 32);
  const cy = (e: number) => {
    const t = (Math.log10(Math.min(100, Math.max(1e-3, e))) + 3) / 5;
    return CH - 18 - t * (CH - 28);
  };
  const line = (key: 'train' | 'val') => curve.map((c, i) => `${i ? 'L' : 'M'}${cx(c.degree).toFixed(1)},${cy(c[key]).toFixed(1)}`).join('');

  let note: string;
  if (train > 0.1) note = 'Underfitting: the curve is too stiff to follow the wave, so both errors are high. This is high bias.';
  else if (val > 3 * train && val > 0.15)
    note = `Overfitting: the curve bends to hit the training points (training error ${fmtE(train)}) but misses new points badly (validation error ${fmtE(val)}). This is high variance. Look at the edges and the gap with no training data.`;
  else note = 'A good balance: the curve follows the wave without chasing the noise, and the validation error is close to the training error.';

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">
        15 <span className="font-semibold text-fd-primary">training points</span> and 40 validation points (hollow) from
        a noisy sine wave (dashed). Fit a polynomial of the chosen degree, optionally with an L2 penalty λ, and compare the
        two errors.
      </p>

      <div className="mt-3 grid gap-4 sm:grid-cols-[minmax(0,22rem)_1fr]">
        <div>
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Degree ${degree} polynomial fit to the training points`} className="w-full rounded border border-fd-border">
            <defs>
              <clipPath id={`${id}-clip`}>
                <rect x={0} y={0} width={W} height={H} />
              </clipPath>
            </defs>
            <line x1={0} y1={H / 2} x2={W} y2={H / 2} stroke="var(--color-fd-border)" />
            <path d={truePath} fill="none" stroke="var(--color-fd-muted-foreground)" strokeDasharray="4 4" strokeWidth={1} />
            {VAL_X.map((x, i) => (
              <circle key={`v${i}`} cx={sx(x)} cy={sy(VAL_Y[i])} r={3} fill="none" stroke="var(--color-fd-muted-foreground)" />
            ))}
            {TRAIN_X.map((x, i) => (
              <circle key={`t${i}`} cx={sx(x)} cy={sy(TRAIN_Y[i])} r={3.5} fill="var(--color-fd-primary)" />
            ))}
            <path d={fitPath} fill="none" stroke="var(--color-done)" strokeWidth={2} clipPath={`url(#${id}-clip)`} />
          </svg>

          <label htmlFor={`${id}-deg`} className="mt-3 flex items-center gap-2 text-sm">
            <span className="w-24">Degree</span>
            <input id={`${id}-deg`} type="range" min={0} max={MAX_DEGREE} value={degree} onChange={(e) => setDegree(Number(e.currentTarget.value))} className="min-w-0 flex-1 accent-fd-primary" />
            <span className="w-10 text-right font-mono tabular-nums">{degree}</span>
          </label>
          <label htmlFor={`${id}-lam`} className="mt-1 flex items-center gap-2 text-sm">
            <span className="w-24">L2 penalty λ</span>
            <input id={`${id}-lam`} type="range" min={0} max={LAMBDAS.length - 1} value={li} onChange={(e) => setLi(Number(e.currentTarget.value))} className="min-w-0 flex-1 accent-fd-primary" />
            <span className="w-10 text-right font-mono tabular-nums">{fmtL(lambda)}</span>
          </label>
        </div>

        <div className="min-w-0">
          <dl className="m-0 grid grid-cols-2 gap-2 font-mono text-sm tabular-nums">
            <div>
              <dt className="font-sans text-xs text-fd-muted-foreground">Training error (MSE)</dt>
              <dd className="m-0" data-testid="train-mse">{fmtE(train)}</dd>
            </div>
            <div>
              <dt className="font-sans text-xs text-fd-muted-foreground">Validation error (MSE)</dt>
              <dd className="m-0" data-testid="val-mse">{fmtE(val)}</dd>
            </div>
          </dl>
          <svg viewBox={`0 0 ${CW} ${CH}`} role="img" aria-label={`Training and validation error by degree at λ = ${fmtL(lambda)}; validation error is lowest at degree ${best.degree}`} className="mt-2 w-full">
            {[1e-3, 1e-2, 0.1, 1, 10, 100].map((e) => (
              <g key={e}>
                <line x1={24} y1={cy(e)} x2={CW - 8} y2={cy(e)} stroke="var(--color-fd-border)" strokeWidth={0.6} />
                <text x={20} y={cy(e) + 3} fontSize={8} textAnchor="end" fill="var(--color-fd-muted-foreground)">
                  {e >= 1 ? e : e.toString()}
                </text>
              </g>
            ))}
            <path d={line('train')} fill="none" stroke="var(--color-fd-primary)" strokeWidth={1.5} />
            <path d={line('val')} fill="none" stroke="var(--color-done)" strokeWidth={1.5} />
            <line x1={cx(degree)} y1={6} x2={cx(degree)} y2={CH - 18} stroke="var(--color-fd-foreground)" strokeDasharray="2 2" strokeWidth={0.8} />
            {[0, 3, 6, 9, 12].map((d) => (
              <text key={d} x={cx(d)} y={CH - 6} fontSize={8} textAnchor="middle" fill="var(--color-fd-muted-foreground)">
                {d}
              </text>
            ))}
          </svg>
          <p className="m-0 text-xs text-fd-muted-foreground">
            Error by degree (log scale): <span className="text-fd-primary">training</span> keeps falling;{' '}
            <span className="text-done">validation</span> falls, then rises. Best degree here: {best.degree}.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                className={btn}
                onClick={() => {
                  setDegree(p.d);
                  setLi(p.li);
                }}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </div>
      <figcaption role="status" aria-live="polite" className="mt-3 text-sm">
        {note}
      </figcaption>
    </figure>
  );
}
