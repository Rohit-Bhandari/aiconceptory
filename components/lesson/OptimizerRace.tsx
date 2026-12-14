'use client';

import { useId, useMemo, useState } from 'react';
import { runOptimizer, SURFACES, type OptName, type SurfaceName, type Vec } from '@/lib/optim';

const W = 320;
const H = 240;
const OPTS: { name: OptName; label: string; color: string }[] = [
  { name: 'sgd', label: 'SGD', color: 'var(--color-fd-foreground)' },
  { name: 'momentum', label: 'Momentum', color: 'var(--color-done)' },
  { name: 'rmsprop', label: 'RMSProp', color: '#5b84b1' },
  { name: 'adam', label: 'Adam', color: 'var(--color-fd-primary)' },
];
const SCALES = [0.25, 0.5, 1, 2, 4];
/** The global minimum of each surface (and the shallow one for two valleys). */
const MINIMA: Record<SurfaceName, Vec[]> = {
  bowl: [[0, 0]],
  banana: [[1, 1]],
  twovalleys: [[-1.0303, 0], [0.9672, 0]],
};

const pill = (on: boolean) =>
  `rounded-md border px-3 py-1.5 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring ${
    on ? 'border-fd-foreground bg-fd-accent font-medium' : 'border-fd-foreground/25 hover:bg-fd-accent'
  }`;

export function OptimizerRace() {
  const id = useId();
  const [surfaceName, setSurfaceName] = useState<SurfaceName>('bowl');
  const [scale, setScale] = useState(1);
  const surface = SURFACES[surfaceName];
  const [steps, setSteps] = useState(surface.steps);
  const [x0, x1, y0, y1] = surface.bounds;
  const px = (x: number) => ((x - x0) / (x1 - x0)) * W;
  const py = (y: number) => H - ((y - y0) / (y1 - y0)) * H;

  const runs = useMemo(
    () => OPTS.map((o) => ({ ...o, lr: surface.lr[o.name] * scale, run: runOptimizer(surface, o.name, surface.lr[o.name] * scale, steps) })),
    [surface, scale, steps],
  );

  // A shaded background: darker where the loss is higher (log scale).
  const cells = useMemo(() => {
    const nx = 40;
    const ny = 30;
    const fmin = Math.min(...MINIMA[surfaceName].map((m) => surface.f(m)));
    const vals: { x: number; y: number; v: number }[] = [];
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < ny; j++) {
        const x = x0 + ((i + 0.5) / nx) * (x1 - x0);
        const y = y0 + ((j + 0.5) / ny) * (y1 - y0);
        vals.push({ x: i, y: j, v: Math.log1p(Math.max(surface.f([x, y]) - fmin, 0)) });
      }
    const top = Math.max(...vals.map((c) => c.v));
    return vals.map((c) => ({ ...c, o: 0.04 + 0.42 * (c.v / top), w: W / nx, h: H / ny }));
  }, [surface, surfaceName, x0, x1, y0, y1]);

  const changeSurface = (s: SurfaceName) => {
    setSurfaceName(s);
    setSteps(SURFACES[s].steps);
  };

  const minima = MINIMA[surfaceName];
  const statusOf = (path: Vec[], diverged: boolean) => {
    if (diverged) return 'blew up';
    const last = path[path.length - 1];
    const d = Math.hypot(last[0] - minima[0][0], last[1] - minima[0][1]);
    if (d < 0.05) return 'reached the minimum';
    if (minima[1] && Math.hypot(last[0] - minima[1][0], last[1] - minima[1][1]) < 0.1) return 'stuck in the shallow valley';
    if (Math.abs(last[0]) > x1 * 3 || Math.abs(last[1]) > y1 * 3) return 'flew off';
    return 'still on its way';
  };

  const notes: Record<SurfaceName, string> = {
    bowl: 'Plain SGD zigzags across the steep walls and crawls along the flat floor. Momentum cancels most of the zigzag and gets furthest; Adam takes a curved route and overshoots a little. At 2× or 4× the learning rate, SGD blows up while Adam and RMSProp survive.',
    banana: 'The valley is easy to fall into but long and curved. SGD needs a tiny learning rate to stay stable, so it crawls along the floor; momentum builds up speed along it.',
    twovalleys: 'Plain gradient descent rolls into the nearest valley and stops, even though the other valley is deeper. Momentum can carry enough speed to cross the ridge: non-convex losses reward a bit of inertia.',
  };

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">
        Four optimizers start from the same point (the circle) on the same loss surface. Darker shading means higher loss;
        stars mark minima. Each uses a learning rate that suits it; scale them all up or down together.
      </p>

      <div role="group" aria-label="Loss surface" className="mt-3 flex flex-wrap gap-2">
        {Object.values(SURFACES).map((s) => (
          <button key={s.name} type="button" aria-pressed={s.name === surfaceName} className={pill(s.name === surfaceName)} onClick={() => changeSurface(s.name)}>
            {s.label}
          </button>
        ))}
      </div>

      <div className="mt-3 grid gap-4 sm:grid-cols-[minmax(0,21rem)_1fr]">
        <div>
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Paths of four optimizers on the ${surface.label}`} className="w-full rounded-md border border-fd-border bg-fd-background">
            <clipPath id={`${id}-clip`}>
              <rect x={0} y={0} width={W} height={H} />
            </clipPath>
            <g>
              {cells.map((c, i) => (
                <rect key={i} x={c.x * c.w} y={H - (c.y + 1) * c.h} width={c.w + 0.5} height={c.h + 0.5} fill="var(--color-fd-muted-foreground)" fillOpacity={c.o} />
              ))}
            </g>
            <g clipPath={`url(#${id}-clip)`}>
              {runs.map((r) => (
                <polyline
                  key={r.name}
                  points={r.run.path.map((p) => `${px(p[0]).toFixed(1)},${py(p[1]).toFixed(1)}`).join(' ')}
                  fill="none"
                  stroke={r.color}
                  strokeWidth={1.8}
                  strokeLinejoin="round"
                />
              ))}
            </g>
            {minima.map((m, i) => (
              <text key={i} x={px(m[0])} y={py(m[1])} fontSize={14} textAnchor="middle" dominantBaseline="middle" fill="var(--color-fd-foreground)">
                ★
              </text>
            ))}
            <circle cx={px(surface.start[0])} cy={py(surface.start[1])} r={4} fill="none" stroke="var(--color-fd-foreground)" strokeWidth={1.5} />
          </svg>
          <label htmlFor={`${id}-steps`} className="mt-3 block text-sm font-medium">
            Steps: <span className="font-mono tabular-nums">{steps}</span>
          </label>
          <input id={`${id}-steps`} type="range" min={1} max={surface.steps * 2} step={1} value={steps} onChange={(e) => setSteps(Number(e.currentTarget.value))} className="mt-1 w-full accent-fd-primary" />
          <div role="group" aria-label="Learning rate scale" className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium">Learning rates ×</span>
            {SCALES.map((s) => (
              <button key={s} type="button" aria-pressed={s === scale} className={pill(s === scale)} onClick={() => setScale(s)}>
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="min-w-0">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="text-left text-xs text-fd-muted-foreground">
                <th className="py-1 pr-2 font-normal">Optimizer</th>
                <th className="py-1 pr-2 font-normal">lr</th>
                <th className="py-1 pr-2 font-normal">Loss now</th>
                <th className="py-1 font-normal">Status</th>
              </tr>
            </thead>
            <tbody>
              {runs.map((r) => {
                const last = r.run.path[r.run.path.length - 1];
                return (
                  <tr key={r.name} className="border-t border-fd-border">
                    <td className="py-1.5 pr-2">
                      <span className="mr-1.5 inline-block size-2.5 rounded-full align-middle" style={{ background: r.color }} />
                      {r.label}
                    </td>
                    <td className="py-1.5 pr-2 font-mono tabular-nums">{Number(r.lr.toPrecision(3))}</td>
                    <td className="py-1.5 pr-2 font-mono tabular-nums" data-testid={`loss-${r.name}`}>
                      {r.run.diverged ? '∞' : Number(surface.f(last).toPrecision(3))}
                    </td>
                    <td className="py-1.5" data-testid={`status-${r.name}`}>
                      {statusOf(r.run.path, r.run.diverged)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <figcaption role="status" aria-live="polite" className="mt-3 text-sm">
            {notes[surfaceName]}
          </figcaption>
        </div>
      </div>
    </figure>
  );
}
