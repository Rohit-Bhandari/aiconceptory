'use client';

import { useState } from 'react';
import { apply, columns, det, describe, fmt, rank, type Mat2, type Vec2 } from '@/lib/linalg2d';
import { NumberField } from './NumberField';
import { A_COLOR, Arrow, B_COLOR, Plane, R, sx, sy, TipLabel } from './Plane';

const PRESETS: { label: string; m: Mat2 }[] = [
  { label: 'Do nothing', m: [[1, 0], [0, 1]] },
  { label: 'Stretch', m: [[2, 0], [0, 1]] },
  { label: 'Rotate 90°', m: [[0, -1], [1, 0]] },
  { label: 'Shear', m: [[1, 1], [0, 1]] },
  { label: 'Mirror', m: [[1, 0], [0, -1]] },
  { label: 'Squash onto a line', m: [[1, 2], [0.5, 1]] },
];

const btn =
  'rounded-md border border-fd-foreground/25 px-3 py-1.5 text-sm hover:bg-fd-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring';

const X_COLOR = 'var(--color-fd-foreground)';
const pt = (v: Vec2) => `${sx(v)},${sy(v)}`;
const vec = (v: Vec2) => `(${fmt(v[0])}, ${fmt(v[1])})`;

export function MatrixExplorer() {
  const [m, setM] = useState<Mat2>([[2, 1], [1, 3]]);
  const [x, setX] = useState<Vec2>([1, 1]);

  const [c1, c2] = columns(m);
  const mx = apply(m, x);
  const d = det(m);
  const r = rank(m);

  const setEntry = (row: 0 | 1, col: 0 | 1, value: number) =>
    setM((prev) => {
      const next: Mat2 = [[...prev[0]], [...prev[1]]];
      next[row][col] = value;
      return next;
    });

  // The image of the grid: each line x = k (or y = k) of the original plane, after M.
  const span = R * 2;
  const gridLines = Array.from({ length: 2 * R + 1 }, (_, i) => i - R).flatMap((k) => [
    [apply(m, [k, -span]), apply(m, [k, span])],
    [apply(m, [-span, k]), apply(m, [span, k])],
  ]);

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">
        Change the matrix and watch the grid move. Its first column is where{' '}
        <span className="font-mono font-semibold text-fd-primary">(1, 0)</span> lands, its second column where{' '}
        <span className="font-mono font-semibold text-done">(0, 1)</span> lands. The shaded shape is where the unit square
        ends up. The dashed arrow is x, the solid one is M x.
      </p>

      <div className="mt-3 grid gap-4 sm:grid-cols-[minmax(0,20rem)_1fr]">
        <Plane label={`The plane after multiplying by the matrix with columns ${vec(c1)} and ${vec(c2)}`}>
          <g stroke="var(--color-fd-muted-foreground)" strokeWidth={0.025} strokeOpacity={0.6}>
            {gridLines.map(([p, q], i) => (
              <line key={i} x1={sx(p)} y1={sy(p)} x2={sx(q)} y2={sy(q)} />
            ))}
          </g>
          <polygon
            points={[[0, 0] as Vec2, c1, [c1[0] + c2[0], c1[1] + c2[1]] as Vec2, c2].map(pt).join(' ')}
            fill="var(--color-fd-primary)"
            fillOpacity={0.12}
            stroke="var(--color-fd-primary)"
            strokeOpacity={0.4}
            strokeWidth={0.03}
          />
          <Arrow to={x} color={X_COLOR} dashed opacity={0.45} width={0.06} />
          <Arrow to={c1} color={A_COLOR} />
          <Arrow to={c2} color={B_COLOR} />
          <Arrow to={mx} color={X_COLOR} width={0.07} />
          <TipLabel at={x} color="var(--color-fd-muted-foreground)">
            x
          </TipLabel>
          <TipLabel at={mx} color={X_COLOR}>
            Mx
          </TipLabel>
        </Plane>

        <div className="min-w-0">
          <div className="flex flex-wrap items-start gap-6">
            <fieldset className="m-0 border-0 p-0">
              <legend className="text-sm font-medium">Matrix M</legend>
              <div className="mt-1 grid w-36 grid-cols-2 gap-1.5 border-x-2 border-fd-foreground/60 px-1.5 py-1">
                <NumberField label="row 1, column 1" value={m[0][0]} onChange={(v) => setEntry(0, 0, v)} className="text-fd-primary" />
                <NumberField label="row 1, column 2" value={m[0][1]} onChange={(v) => setEntry(0, 1, v)} className="text-done" />
                <NumberField label="row 2, column 1" value={m[1][0]} onChange={(v) => setEntry(1, 0, v)} className="text-fd-primary" />
                <NumberField label="row 2, column 2" value={m[1][1]} onChange={(v) => setEntry(1, 1, v)} className="text-done" />
              </div>
            </fieldset>
            <fieldset className="m-0 border-0 p-0">
              <legend className="text-sm font-medium">Vector x</legend>
              <div className="mt-1 grid w-[4.5rem] gap-1.5 border-x-2 border-fd-foreground/60 px-1.5 py-1">
                <NumberField label="x, first entry" value={x[0]} onChange={(v) => setX([v, x[1]])} />
                <NumberField label="x, second entry" value={x[1]} onChange={(v) => setX([x[0], v])} />
              </div>
            </fieldset>
          </div>

          <dl className="m-0 mt-4 grid gap-2 font-mono text-sm tabular-nums">
            <div>
              <dt className="text-xs font-sans text-fd-muted-foreground">
                M x mixes the columns, using the entries of x as amounts
              </dt>
              <dd className="m-0">
                M x = {fmt(x[0])} × <span className="text-fd-primary">{vec(c1)}</span> + {fmt(x[1])} ×{' '}
                <span className="text-done">{vec(c2)}</span> = <strong data-testid="mx">{vec(mx)}</strong>
              </dd>
            </div>
            <div>
              <dt className="text-xs font-sans text-fd-muted-foreground">
                Determinant (how areas scale) and rank (how many independent columns)
              </dt>
              <dd className="m-0">
                det = <span data-testid="det">{fmt(d)}</span>, rank = <span data-testid="rank">{r}</span>
              </dd>
            </div>
          </dl>

          <div className="mt-4 flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button key={p.label} type="button" className={btn} onClick={() => setM(p.m)}>
                {p.label}
              </button>
            ))}
          </div>

          <figcaption role="status" aria-live="polite" className="mt-3 text-sm">
            {describe(m)}
          </figcaption>
        </div>
      </div>
    </figure>
  );
}
