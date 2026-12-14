'use client';

import { useEffect, useId, useMemo, useState } from 'react';
import { A, ANGLE, B, MINIMUM, START, describeRun, loss, run, type Point, type RunKind } from '@/lib/descent';

// View: x from -3.5 to 5.5, y from -2.5 to 2.5, 80 px per unit, minimum in the centre.
const W = 720;
const H = 400;
const SCALE = 80;
const X0 = -3.5;
const Y1 = 2.5;
const sx = (x: number) => (x - X0) * SCALE;
const sy = (y: number) => (Y1 - y) * SCALE;

const STEPS = 100;
const MS_PER_STEP = 28;

// The slider is an index into these learning rates: roughly even on a log scale, every value
// distinct, so each arrow-key press changes the rate. Extra stops near 1, where the ball goes
// from zigzagging into the valley to bouncing for ever to escaping.
const MANTISSAS = [1, 1.5, 2, 3, 4, 5, 7];
export const LEARNING_RATES: readonly number[] = [
  ...[0.001, 0.01].flatMap((decade) => MANTISSAS.map((m) => Number((m * decade).toPrecision(2)))),
  0.1, 0.12, 0.15, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 0.95, 1, 1.05, 1.1, 1.2,
];
const DEFAULT_INDEX = LEARNING_RATES.indexOf(0.1);
const formatLr = (lr: number) => String(lr);

// Loss levels for the contour rings: evenly spaced in loss, so rings crowd where the slope is steep.
const LEVELS = [0.12, ...Array.from({ length: 24 }, (_, i) => 0.55 * (i + 1))];

const CAPTIONS: Record<RunKind | 'idle' | 'running', string> = {
  idle: 'Press play or move the slider to let the ball roll downhill.',
  running: 'Rolling…',
  settling: 'Settling into the valley: each step is a sensible size.',
  overshooting: 'Overshooting: the steps are too big, so the ball jumps across the valley instead of into it.',
  slow: 'Too slow: the steps are tiny, so after 100 of them the ball has barely moved.',
};

/** Points worth drawing: stop once the ball leaves the frame or has arrived. */
function visiblePath(path: Point[]): Point[] {
  const out: Point[] = [];
  for (const p of path) {
    out.push(p);
    const outside = p.x < X0 - 1 || p.x > X0 + W / SCALE + 1 || Math.abs(p.y) > Y1 + 1;
    const arrived = Math.hypot(p.x - MINIMUM.x, p.y - MINIMUM.y) < 0.002;
    if (outside || arrived) break;
  }
  return out;
}

function pointAt(path: Point[], t: number): Point {
  const end = path.length - 1;
  const clamped = Math.min(Math.max(t, 0), end);
  const i = Math.floor(clamped);
  const a = path[i];
  const b = path[Math.min(i + 1, end)];
  const f = clamped - i;
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
}

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
}

type Phase = 'idle' | 'running' | 'done';

export function LossLandscape() {
  const sliderId = useId();
  const captionId = useId();
  const [index, setIndex] = useState(DEFAULT_INDEX);
  const lr = LEARNING_RATES[index];
  const [phase, setPhase] = useState<Phase>('idle');
  const [t, setT] = useState(0);
  const [runId, setRunId] = useState(0);

  const fullPath = useMemo(() => run(START, lr, STEPS), [lr]);
  const kind = useMemo(() => describeRun(fullPath), [fullPath]);
  const path = useMemo(() => visiblePath(fullPath), [fullPath]);
  const last = path.length - 1;

  useEffect(() => {
    if (phase !== 'running') return;
    let frame = 0;
    const began = performance.now();
    const tick = (now: number) => {
      // rAF's timestamp is the frame's start, which can be slightly before `began`.
      const next = Math.min(Math.max((now - began) / MS_PER_STEP, 0), last);
      setT(next);
      if (next >= last) {
        setPhase('done');
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [phase, runId, last]);

  function start(nextLr: number) {
    if (prefersReducedMotion()) {
      setT(visiblePath(run(START, nextLr, STEPS)).length - 1);
      setPhase('done');
      return;
    }
    setT(0);
    setPhase('running');
    setRunId((n) => n + 1);
  }

  function reset() {
    // Stays focusable when idle (aria-disabled, not disabled) so keyboard focus is never dropped.
    if (phase === 'idle') return;
    setT(0);
    setPhase('idle');
  }

  const shown = phase === 'idle' ? 0 : t;
  const ball = pointAt(path, shown);
  const whole = Math.floor(shown);
  const trail = [...path.slice(0, whole + 1), ball];
  const escaped = phase === 'done' && kind === 'overshooting' && last < STEPS;

  const rotate = (-ANGLE * 180) / Math.PI;
  const cx = sx(MINIMUM.x);
  const cy = sy(MINIMUM.y);

  return (
    <figure className="m-0">
      <div className="overflow-hidden rounded-lg border border-fd-border bg-fd-background/60">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="block h-auto w-full"
          role="img"
          aria-label="Contour map of a loss valley. A ball starts on the upper left slope and takes gradient descent steps towards the lowest point in the middle."
        >
          <g className="text-fd-muted-foreground" fill="none" stroke="currentColor">
            {LEVELS.map((level, i) => (
              <ellipse
                key={level}
                cx={cx}
                cy={cy}
                rx={Math.sqrt((2 * level) / A) * SCALE}
                ry={Math.sqrt((2 * level) / B) * SCALE}
                transform={`rotate(${rotate} ${cx} ${cy})`}
                strokeWidth={1}
                strokeOpacity={Math.max(0.18, 0.7 - i * 0.025)}
              />
            ))}
          </g>

          <g className="text-fd-foreground" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
            <line x1={cx - 7} y1={cy} x2={cx + 7} y2={cy} />
            <line x1={cx} y1={cy - 7} x2={cx} y2={cy + 7} />
          </g>
          <text x={cx + 12} y={cy + 24} className="fill-fd-foreground text-[24px] sm:text-[17px]">
            lowest loss
          </text>

          <circle
            cx={sx(START.x)}
            cy={sy(START.y)}
            r={9}
            fill="none"
            strokeWidth={1.5}
            strokeDasharray="3 3"
            className="stroke-fd-muted-foreground"
          />
          <text x={sx(START.x) - 18} y={sy(START.y) - 18} className="fill-fd-muted-foreground text-[24px] sm:text-[17px]">
            start
          </text>

          {phase !== 'idle' ? (
            <g className="text-fd-primary">
              <polyline
                points={trail.map((p) => `${sx(p.x)},${sy(p.y)}`).join(' ')}
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeOpacity={0.55}
                strokeLinejoin="round"
              />
              {path.slice(1, whole + 1).map((p, i) => (
                <circle key={i} cx={sx(p.x)} cy={sy(p.y)} r={2.25} fill="currentColor" fillOpacity={0.7} />
              ))}
            </g>
          ) : null}

          <circle cx={sx(ball.x)} cy={sy(ball.y)} r={8} className="fill-fd-primary" />
        </svg>
      </div>

      <div className="mt-4 flex flex-wrap items-end gap-x-6 gap-y-3">
        <div className="min-w-[14rem] flex-1">
          <div className="flex items-baseline justify-between gap-3">
            <label htmlFor={sliderId} className="text-sm font-medium">
              Learning rate
            </label>
            <output htmlFor={sliderId} className="font-mono text-sm tabular-nums">
              {formatLr(lr)}
            </output>
          </div>
          <input
            id={sliderId}
            type="range"
            min={0}
            max={LEARNING_RATES.length - 1}
            step={1}
            value={index}
            aria-valuetext={formatLr(lr)}
            aria-describedby={captionId}
            onChange={(e) => {
              const next = Number(e.currentTarget.value);
              if (next === index || !(next in LEARNING_RATES)) return;
              setIndex(next);
              start(LEARNING_RATES[next]);
            }}
            className="mt-2 block w-full accent-fd-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-fd-ring"
          />
          <div className="mt-1 flex justify-between text-xs text-fd-muted-foreground" aria-hidden="true">
            <span>{formatLr(LEARNING_RATES[0])}, tiny steps</span>
            <span>{formatLr(LEARNING_RATES[LEARNING_RATES.length - 1])}, huge steps</span>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => start(lr)}
            className="inline-flex items-center gap-2 rounded-md border border-fd-foreground/80 px-3.5 py-2 text-sm font-medium hover:bg-fd-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring"
          >
            <svg viewBox="0 0 12 12" className="size-3" aria-hidden="true">
              <path d="M2.5 1.5v9l8-4.5z" fill="currentColor" />
            </svg>
            {phase === 'idle' ? 'Play' : 'Play again'}
          </button>
          <button
            type="button"
            onClick={reset}
            aria-disabled={phase === 'idle'}
            className="rounded-md px-3 py-2 text-sm text-fd-muted-foreground hover:text-fd-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring aria-disabled:cursor-default aria-disabled:opacity-60 aria-disabled:hover:text-fd-muted-foreground"
          >
            Reset
          </button>
        </div>
      </div>

      <figcaption className="mt-4">
        <p id={captionId} aria-live="polite" className="m-0 min-h-[3em] max-w-[60ch] text-base">
          {phase === 'done' ? CAPTIONS[kind] : CAPTIONS[phase]}
        </p>
        <p className="m-0 mt-1 text-sm tabular-nums text-fd-muted-foreground">
          {phase === 'idle'
            ? `Step 0 · loss ${loss(START).toFixed(2)}`
            : escaped
              ? `Step ${whole} · loss ${loss(ball).toFixed(1)} and climbing, so the ball left the map`
              : `Step ${whole} of ${last} · loss ${loss(ball).toFixed(loss(ball) < 0.01 ? 4 : 2)}`}
        </p>
      </figcaption>
    </figure>
  );
}
