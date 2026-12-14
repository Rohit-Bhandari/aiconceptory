'use client';

import { useId, useState } from 'react';
import { eig2, offLine, svd2 } from '@/lib/eigen2d';
import { apply, dot, fmt, type Mat2, type Vec2 } from '@/lib/linalg2d';
import { NumberField } from './NumberField';
import { A_COLOR, Arrow, B_COLOR, Plane, R, sx, sy, TipLabel } from './Plane';

// Everything is drawn 1.5 times larger than its true size so the unit circle is easy to see.
const SCALE = 1.5;
const scaled = (v: Vec2): Vec2 => [v[0] * SCALE, v[1] * SCALE];
const V_COLOR = 'var(--color-fd-foreground)';

const PRESETS: { label: string; m: Mat2 }[] = [
  { label: 'Symmetric', m: [[2, 1], [1, 2]] },
  { label: 'Upper triangular', m: [[3, 1], [0, 2]] },
  { label: 'Stretch and flip', m: [[1, -2], [-1, 0.5]] },
  { label: 'Shear', m: [[1, 1], [0, 1]] },
  { label: 'Rotate 90°', m: [[0, -1], [1, 0]] },
];

const btn =
  'rounded-md border border-fd-foreground/25 px-3 py-1.5 text-sm hover:bg-fd-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring';

const angleOf = (v: Vec2) => {
  const a = (Math.atan2(v[1], v[0]) * 180) / Math.PI;
  return ((a % 180) + 180) % 180;
};
const vec = (v: Vec2) => `(${fmt(v[0])}, ${fmt(v[1])})`;
const TOL = 0.02;

export function EigenExplorer() {
  const id = useId();
  const [m, setM] = useState<Mat2>([[3, 1], [0, 2]]);
  const [angle, setAngle] = useState(60);

  const rad = (angle * Math.PI) / 180;
  const v: Vec2 = [Math.cos(rad), Math.sin(rad)];
  const mv = apply(m, v);
  const e = eig2(m);
  const svd = svd2(m);
  const off = offLine(m, v);
  const onLine = off === null || off < TOL;

  const setEntry = (row: 0 | 1, col: 0 | 1, value: number) =>
    setM((prev) => {
      const next: Mat2 = [[...prev[0]], [...prev[1]]];
      next[row][col] = value;
      return next;
    });

  // Distinct eigen directions (a shear has one, a multiple of I has every direction).
  let directions: Vec2[] = [];
  if (e.kind === 'real' && e.vectors) {
    const [d1, d2] = e.vectors;
    directions = Math.abs(d1[0] * d2[1] - d1[1] * d2[0]) < 1e-6 ? [d1] : [d1, d2];
  }

  const ellipse = Array.from({ length: 96 }, (_, i) => {
    const t = (i / 96) * 2 * Math.PI;
    return scaled(apply(m, [Math.cos(t), Math.sin(t)]));
  });

  let eigenText: string;
  if (e.kind === 'complex')
    eigenText = `complex (${fmt(e.re)} ± ${fmt(e.im)}i): no real direction stays on its line`;
  else if (!e.vectors) eigenText = `λ = ${fmt(e.values[0])} for every direction`;
  else if (directions.length === 1) eigenText = `λ = ${fmt(e.values[0])} twice, but only one direction`;
  else eigenText = `λ₁ = ${fmt(e.values[0])}, λ₂ = ${fmt(e.values[1])}`;

  let status: string;
  if (off === null)
    status = 'M sends v to the origin: v is an eigenvector with eigenvalue 0, a direction the matrix squashes flat.';
  else if (onLine) {
    const lambda = dot(mv, v); // v has length 1
    status = `v and M v lie on the same line, so v is an eigenvector. M only ${
      lambda < 0 ? 'flips and ' : ''
    }scales it, by λ = ${fmt(lambda)}.`;
  } else if (e.kind === 'complex')
    status = 'M v is knocked off v’s line. For this matrix every direction is turned, so you will not find an eigenvector.';
  else status = 'M v is knocked off v’s line, so v is not an eigenvector. Turn v until the two arrows line up.';

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">
        Turn the unit vector <span className="font-mono font-semibold">v</span> and watch where the matrix sends it (
        <span className="font-mono font-semibold text-fd-primary">M v</span>). Dashed green lines mark the eigenvector
        directions. The shaded ellipse is where the whole unit circle lands; its long and short half-axes are the singular
        values.
      </p>

      <div className="mt-3 grid gap-4 sm:grid-cols-[minmax(0,20rem)_1fr]">
        <div>
          <Plane label={`v at ${fmt(angle, 0)} degrees and M v at ${vec(mv)}`}>
            <circle cx={0} cy={0} r={SCALE} fill="none" stroke="var(--color-fd-muted-foreground)" strokeWidth={0.03} strokeDasharray="0.12 0.1" />
            <polygon
              points={ellipse.map((p) => `${sx(p)},${sy(p)}`).join(' ')}
              fill="var(--color-fd-primary)"
              fillOpacity={0.1}
              stroke="var(--color-fd-primary)"
              strokeOpacity={0.45}
              strokeWidth={0.03}
            />
            {svd.s.map((s, i) => {
              const tip = scaled([svd.u[i][0] * s, svd.u[i][1] * s]);
              return (
                <line key={i} x1={0} y1={0} x2={sx(tip)} y2={sy(tip)} stroke="var(--color-fd-primary)" strokeOpacity={0.5} strokeWidth={0.04} />
              );
            })}
            {directions.map((d, i) => (
              <line
                key={i}
                x1={-d[0] * R * 1.5}
                y1={d[1] * R * 1.5}
                x2={d[0] * R * 1.5}
                y2={-d[1] * R * 1.5}
                stroke={B_COLOR}
                strokeWidth={0.05}
                strokeDasharray="0.2 0.14"
              />
            ))}
            <Arrow to={scaled(v)} color={V_COLOR} width={0.07} />
            <Arrow to={scaled(mv)} color={A_COLOR} />
            <TipLabel at={scaled(v)} color={V_COLOR}>
              v
            </TipLabel>
            <TipLabel at={scaled(mv)} color={A_COLOR}>
              Mv
            </TipLabel>
          </Plane>
          <label htmlFor={`${id}-angle`} className="mt-3 block text-sm font-medium">
            Direction of v: <span className="font-mono tabular-nums">{fmt(angle, 1)}°</span>
          </label>
          <input
            id={`${id}-angle`}
            type="range"
            min={0}
            max={179.5}
            step={0.5}
            value={angle}
            onChange={(ev) => setAngle(Number(ev.currentTarget.value))}
            className="mt-1 w-full accent-fd-primary"
          />
        </div>

        <div className="min-w-0">
          <fieldset className="m-0 border-0 p-0">
            <legend className="text-sm font-medium">Matrix M</legend>
            <div className="mt-1 grid w-36 grid-cols-2 gap-1.5 border-x-2 border-fd-foreground/60 px-1.5 py-1">
              <NumberField label="row 1, column 1" value={m[0][0]} onChange={(x) => setEntry(0, 0, x)} />
              <NumberField label="row 1, column 2" value={m[0][1]} onChange={(x) => setEntry(0, 1, x)} />
              <NumberField label="row 2, column 1" value={m[1][0]} onChange={(x) => setEntry(1, 0, x)} />
              <NumberField label="row 2, column 2" value={m[1][1]} onChange={(x) => setEntry(1, 1, x)} />
            </div>
          </fieldset>

          <dl className="m-0 mt-4 grid gap-2 font-mono text-sm tabular-nums">
            <div>
              <dt className="font-sans text-xs text-fd-muted-foreground">v and where it lands</dt>
              <dd className="m-0">
                v = {vec(v)}, M v = <span data-testid="mv">{vec(mv)}</span>
              </dd>
            </div>
            <div>
              <dt className="font-sans text-xs text-fd-muted-foreground">Eigenvalues: how much each kept direction is scaled</dt>
              <dd className="m-0" data-testid="eigen">
                {eigenText}
              </dd>
            </div>
            <div>
              <dt className="font-sans text-xs text-fd-muted-foreground">Singular values: the ellipse’s half-axes</dt>
              <dd className="m-0" data-testid="singular">
                σ₁ = {fmt(svd.s[0])}, σ₂ = {fmt(svd.s[1])}
              </dd>
            </div>
          </dl>

          <div className="mt-4 flex flex-wrap gap-2">
            {directions.map((d, i) => (
              <button key={i} type="button" className={btn} onClick={() => setAngle(angleOf(d))}>
                Snap to eigenvector {directions.length > 1 ? i + 1 : ''}
              </button>
            ))}
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button key={p.label} type="button" className={btn} onClick={() => setM(p.m)}>
                {p.label}
              </button>
            ))}
          </div>

          <figcaption role="status" aria-live="polite" className="mt-3 text-sm">
            {status}
          </figcaption>
        </div>
      </div>
    </figure>
  );
}
