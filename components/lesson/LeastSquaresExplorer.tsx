'use client';

import { useId, useMemo, useRef, useState } from 'react';
import { fitLine, predict, rSquared, sse, type Line, type Pt } from '@/lib/least-squares';

const BASE: Pt[] = [
  [1, 2.1],
  [2, 2.9],
  [3, 4.2],
  [4, 4.4],
  [5, 5.8],
  [6, 5.9],
  [7, 7.4],
  [8, 7.6],
];
const OUTLIER: Pt = [9, 1];
const MEAN_Y = BASE.reduce((s, p) => s + p[1], 0) / BASE.length;

// Both axes run from 0 to 10 at the same scale, so a squared error really is drawn as a square.
const PAD = 22;
const K = 27;
const SIZE = PAD + 10 * K + 8;
const px = (x: number) => PAD + x * K;
const py = (y: number) => 8 + (10 - y) * K;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const round1 = (v: number) => Math.round(v * 10) / 10;

const btn =
  'rounded-md border border-fd-foreground/25 px-3 py-1.5 text-sm hover:bg-fd-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring';

export function LeastSquaresExplorer() {
  const id = useId();
  const [pts, setPts] = useState<Pt[]>(BASE);
  const [outlier, setOutlier] = useState(false);
  const [line, setLine] = useState<Line>({ slope: 0, intercept: Math.round(MEAN_Y * 20) / 20 });
  const [squares, setSquares] = useState(true);
  const [showBest, setShowBest] = useState(false);
  const [drag, setDrag] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const all = useMemo<Pt[]>(() => (outlier ? [...pts, OUTLIER] : pts), [pts, outlier]);
  const best = useMemo(() => fitLine(all), [all]);
  const mine = sse(line, all);
  const bestSse = sse(best, all);
  const atBest = mine <= bestSse * 1.005 + 1e-9;

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (drag === null) return;
    const ctm = svgRef.current?.getScreenCTM();
    if (!ctm) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
    const x = clamp(round1((p.x - PAD) / K), 0, 10);
    const y = clamp(round1(10 - (p.y - 8) / K), 0, 10);
    setPts((old) => old.map((q, i) => (i === drag ? [x, y] : q)));
  };

  const segment = (l: Line) => {
    const y0 = predict(l, 0);
    const y1 = predict(l, 10);
    return { x1: px(0), y1: py(y0), x2: px(10), y2: py(y1) };
  };

  let note: string;
  if (atBest) {
    note = 'This is the least-squares line: no other slope and intercept give a smaller total area of squares.';
    if (outlier) {
      const r = OUTLIER[1] - predict(best, OUTLIER[0]);
      const share = Math.round(((r * r) / bestSse) * 100);
      note += ` The one far point supplies ${share}% of that area, so it drags the line towards itself and flattens the slope for everyone else.`;
    }
  } else {
    note = `Your squares add up to ${mine.toFixed(2)}, which is ${(mine / bestSse).toFixed(1)} times the smallest possible total (${bestSse.toFixed(2)}). Tilt or shift the line to shrink the total area.`;
  }

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">
        Move <span className="font-semibold text-fd-primary">your line</span> with the sliders. Each point&apos;s error
        is drawn as a square, so the total area is the sum of squared errors that least squares makes as small as possible.
        You can also drag the points.
      </p>

      <div className="mt-3 grid gap-4 sm:grid-cols-[minmax(0,20rem)_1fr]">
        <div>
          <svg
            ref={svgRef}
            viewBox={`0 0 ${SIZE} ${SIZE}`}
            role="img"
            aria-label={`Scatter plot with your line y = ${line.slope.toFixed(2)}x + ${line.intercept.toFixed(2)} and its squared errors`}
            className="w-full touch-none select-none rounded border border-fd-border bg-fd-background"
            onPointerMove={onMove}
            onPointerUp={() => setDrag(null)}
            onPointerCancel={() => setDrag(null)}
          >
            <defs>
              <clipPath id={`${id}-clip`}>
                <rect x={px(0)} y={py(10)} width={10 * K} height={10 * K} />
              </clipPath>
            </defs>
            {[0, 2, 4, 6, 8, 10].map((t) => (
              <g key={t}>
                <line x1={px(t)} y1={py(0)} x2={px(t)} y2={py(10)} stroke="var(--color-fd-border)" strokeWidth={0.6} />
                <line x1={px(0)} y1={py(t)} x2={px(10)} y2={py(t)} stroke="var(--color-fd-border)" strokeWidth={0.6} />
                <text x={px(t)} y={py(0) + 13} fontSize={9} textAnchor="middle" fill="var(--color-fd-muted-foreground)">
                  {t}
                </text>
                <text x={px(0) - 5} y={py(t) + 3} fontSize={9} textAnchor="end" fill="var(--color-fd-muted-foreground)">
                  {t}
                </text>
              </g>
            ))}
            <g clipPath={`url(#${id}-clip)`}>
              {squares &&
                all.map(([x, y], i) => {
                  const yhat = predict(line, x);
                  const side = Math.abs(y - yhat);
                  const left = x + side > 10 ? x - side : x;
                  return (
                    <rect
                      key={`s${i}`}
                      x={px(left)}
                      y={py(Math.max(y, yhat))}
                      width={side * K}
                      height={side * K}
                      fill="var(--color-fd-primary)"
                      fillOpacity={0.13}
                      stroke="var(--color-fd-primary)"
                      strokeOpacity={0.5}
                      strokeWidth={0.8}
                    />
                  );
                })}
              {showBest && <line {...segment(best)} stroke="var(--color-done)" strokeWidth={2} strokeDasharray="6 4" />}
              <line {...segment(line)} stroke="var(--color-fd-primary)" strokeWidth={2} />
            </g>
            {all.map(([x, y], i) => {
              const isOutlier = outlier && i === all.length - 1;
              return (
                <circle
                  key={`p${i}`}
                  cx={px(x)}
                  cy={py(y)}
                  r={isOutlier ? 6 : 5}
                  fill={isOutlier ? 'var(--color-fd-background)' : 'var(--color-fd-foreground)'}
                  stroke="var(--color-fd-foreground)"
                  strokeWidth={1.5}
                  className={isOutlier ? undefined : 'cursor-grab'}
                  onPointerDown={
                    isOutlier
                      ? undefined
                      : (e) => {
                          e.currentTarget.ownerSVGElement?.setPointerCapture(e.pointerId);
                          setDrag(i);
                        }
                  }
                />
              );
            })}
          </svg>

          <label htmlFor={`${id}-m`} className="mt-3 flex items-center gap-2 text-sm">
            <span className="w-20">Slope</span>
            <input
              id={`${id}-m`}
              type="range"
              min={-1}
              max={2}
              step={0.01}
              value={clamp(line.slope, -1, 2)}
              onChange={(e) => setLine({ ...line, slope: Number(e.currentTarget.value) })}
              className="min-w-0 flex-1 accent-fd-primary"
            />
            <span className="w-12 text-right font-mono tabular-nums">{line.slope.toFixed(2)}</span>
          </label>
          <label htmlFor={`${id}-b`} className="mt-1 flex items-center gap-2 text-sm">
            <span className="w-20">Intercept</span>
            <input
              id={`${id}-b`}
              type="range"
              min={-2}
              max={8}
              step={0.05}
              value={clamp(line.intercept, -2, 8)}
              onChange={(e) => setLine({ ...line, intercept: Number(e.currentTarget.value) })}
              className="min-w-0 flex-1 accent-fd-primary"
            />
            <span className="w-12 text-right font-mono tabular-nums">{line.intercept.toFixed(2)}</span>
          </label>
        </div>

        <div className="min-w-0">
          <dl className="m-0 grid grid-cols-2 gap-3 font-mono text-sm tabular-nums">
            <div>
              <dt className="font-sans text-xs text-fd-muted-foreground">Your total squared error</dt>
              <dd className="m-0 text-base" data-testid="sse-yours">
                {mine.toFixed(2)}
              </dd>
            </div>
            <div>
              <dt className="font-sans text-xs text-fd-muted-foreground">Smallest possible</dt>
              <dd className="m-0 text-base" data-testid="sse-best">
                {bestSse.toFixed(2)}
              </dd>
            </div>
            <div>
              <dt className="font-sans text-xs text-fd-muted-foreground">Your R²</dt>
              <dd className="m-0" data-testid="r2">
                {(Math.abs(rSquared(line, all)) < 0.0005 ? 0 : rSquared(line, all)).toFixed(3)}
              </dd>
            </div>
            <div>
              <dt className="font-sans text-xs text-fd-muted-foreground">Best line</dt>
              <dd className="m-0" data-testid="best-line">
                y = {best.slope.toFixed(2)}x {best.intercept < 0 ? '−' : '+'} {Math.abs(best.intercept).toFixed(2)}
              </dd>
            </div>
          </dl>

          <div className="mt-3 flex flex-col gap-1 text-sm">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={squares} onChange={(e) => setSquares(e.currentTarget.checked)} className="accent-fd-primary" />
              <span>Show the squared errors</span>
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={showBest} onChange={(e) => setShowBest(e.currentTarget.checked)} className="accent-fd-primary" />
              <span>
                Show the best line (<span className="text-done">dashed</span>)
              </span>
            </label>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className={btn} onClick={() => setLine({ ...best })}>
              Snap to the best line
            </button>
            <button type="button" className={btn} onClick={() => setOutlier((o) => !o)}>
              {outlier ? 'Remove the outlier' : 'Add an outlier'}
            </button>
            <button
              type="button"
              className={btn}
              onClick={() => {
                setPts(BASE);
                setOutlier(false);
                setLine({ slope: 0, intercept: Math.round(MEAN_Y * 20) / 20 });
              }}
            >
              Start again
            </button>
          </div>
        </div>
      </div>
      <figcaption role="status" aria-live="polite" className="mt-3 text-sm">
        {note}
      </figcaption>
    </figure>
  );
}
