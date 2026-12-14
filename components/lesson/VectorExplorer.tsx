'use client';

import { useRef, useState } from 'react';
import { angleDeg, cosine, dot, fmt, norm, projectOnto, type Vec2 } from '@/lib/linalg2d';
import { NumberField } from './NumberField';
import { A_COLOR, Arrow, B_COLOR, Plane, R, sx, sy, TipLabel } from './Plane';

const LIMIT = R - 0.5;
const snap = (v: number) => Math.max(-LIMIT, Math.min(LIMIT, Math.round(v * 2) / 2));

const PRESETS: { label: string; a: Vec2; b: Vec2 }[] = [
  { label: 'Similar direction', a: [3, 1], b: [1, 2] },
  { label: 'At right angles', a: [3, 1], b: [-1, 3] },
  { label: 'Opposite', a: [3, 1], b: [-2, -1.5] },
];

const btn =
  'rounded-md border border-fd-foreground/25 px-3 py-1.5 text-sm hover:bg-fd-accent disabled:cursor-default disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring';

export function VectorExplorer() {
  const [a, setA] = useState<Vec2>([3, 1]);
  const [b, setB] = useState<Vec2>([1, 2]);
  const [dragging, setDragging] = useState<'a' | 'b' | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const d = dot(a, b);
  const c = cosine(a, b);
  const angle = angleDeg(a, b);
  const proj = projectOnto(b, a);
  const doubled: Vec2 = [b[0] * 2, b[1] * 2];
  const canDouble = Math.abs(doubled[0]) <= LIMIT && Math.abs(doubled[1]) <= LIMIT && norm(b) > 0;

  const pointFrom = (e: React.PointerEvent<SVGSVGElement>): Vec2 | null => {
    const svg = svgRef.current;
    const ctm = svg?.getScreenCTM();
    if (!svg || !ctm) return null;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
    return [snap(p.x), snap(-p.y)];
  };

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging) return;
    const p = pointFrom(e);
    if (!p) return;
    (dragging === 'a' ? setA : setB)(p);
  };

  const handle = (which: 'a' | 'b', at: Vec2, color: string) => (
    <circle
      cx={sx(at)}
      cy={sy(at)}
      r={0.32}
      fill={color}
      fillOpacity={dragging === which ? 0.45 : 0.2}
      stroke={color}
      strokeWidth={0.05}
      className="cursor-grab"
      onPointerDown={(e) => {
        e.currentTarget.ownerSVGElement?.setPointerCapture(e.pointerId);
        setDragging(which);
      }}
    />
  );

  let verdict: string;
  if (c === null) verdict = 'One vector has zero length, so there is no angle and no direction to compare.';
  else if (Math.abs(d) < 1e-9) verdict = 'The dot product is 0: the vectors are at right angles, so b casts no shadow on a.';
  else if (d > 0) verdict = 'The dot product is positive: the vectors point roughly the same way.';
  else verdict = 'The dot product is negative: b points away from a, so its shadow falls behind the origin.';

  // A faint line through a, so the shadow is visible even when it falls outside the arrow.
  const lineEnd: Vec2 | null = norm(a) > 0 ? [(a[0] / norm(a)) * R * 1.5, (a[1] / norm(a)) * R * 1.5] : null;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">
        Drag the tips of <span className="font-mono font-semibold text-fd-primary">a</span> and{' '}
        <span className="font-mono font-semibold text-done">b</span>, or type their coordinates. The shaded stretch
        along a is b&apos;s shadow, its projection.
      </p>

      <div className="mt-3 grid gap-4 sm:grid-cols-[minmax(0,20rem)_1fr]">
        <div>
          <Plane
            label={`Vector a at (${fmt(a[0])}, ${fmt(a[1])}) and vector b at (${fmt(b[0])}, ${fmt(b[1])})`}
            svgRef={svgRef}
            onPointerMove={onMove}
            onPointerUp={() => setDragging(null)}
          >
            {lineEnd && (
              <line
                x1={-sx(lineEnd)}
                y1={-sy(lineEnd)}
                x2={sx(lineEnd)}
                y2={sy(lineEnd)}
                stroke={A_COLOR}
                strokeWidth={0.03}
                strokeOpacity={0.35}
              />
            )}
            {proj && (
              <>
                <line
                  x1={0}
                  y1={0}
                  x2={sx(proj.vector)}
                  y2={sy(proj.vector)}
                  stroke={B_COLOR}
                  strokeWidth={0.28}
                  strokeOpacity={0.35}
                  strokeLinecap="round"
                />
                <line
                  x1={sx(b)}
                  y1={sy(b)}
                  x2={sx(proj.vector)}
                  y2={sy(proj.vector)}
                  stroke="var(--color-fd-muted-foreground)"
                  strokeWidth={0.04}
                  strokeDasharray="0.15 0.12"
                />
              </>
            )}
            <Arrow to={a} color={A_COLOR} />
            <Arrow to={b} color={B_COLOR} />
            <TipLabel at={a} color={A_COLOR}>
              a
            </TipLabel>
            <TipLabel at={b} color={B_COLOR}>
              b
            </TipLabel>
            {handle('a', a, A_COLOR)}
            {handle('b', b, B_COLOR)}
          </Plane>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {(
              [
                ['a', a, setA],
                ['b', b, setB],
              ] as const
            ).map(([name, v, set]) => (
              <fieldset key={name} className="m-0 min-w-0 border-0 p-0">
                <legend className={`font-mono text-sm font-semibold ${name === 'a' ? 'text-fd-primary' : 'text-done'}`}>
                  {name}
                </legend>
                <div className="mt-1 grid grid-cols-2 gap-1.5">
                  <NumberField label={`${name} x`} value={v[0]} min={-LIMIT} max={LIMIT} onChange={(x) => set([x, v[1]])} />
                  <NumberField label={`${name} y`} value={v[1]} min={-LIMIT} max={LIMIT} onChange={(y) => set([v[0], y])} />
                </div>
              </fieldset>
            ))}
          </div>
        </div>

        <div className="min-w-0">
          <dl className="m-0 grid gap-2 font-mono text-sm tabular-nums">
            <div>
              <dt className="text-xs font-sans text-fd-muted-foreground">Dot product: multiply matching numbers, then add</dt>
              <dd className="m-0">
                a·b = {fmt(a[0])} × {fmt(b[0])} + {fmt(a[1])} × {fmt(b[1])} ={' '}
                <strong data-testid="dot">{fmt(d)}</strong>
              </dd>
            </div>
            <div>
              <dt className="text-xs font-sans text-fd-muted-foreground">Lengths</dt>
              <dd className="m-0">
                |a| = <span data-testid="len-a">{fmt(norm(a))}</span>, |b| = <span data-testid="len-b">{fmt(norm(b))}</span>
              </dd>
            </div>
            <div>
              <dt className="text-xs font-sans text-fd-muted-foreground">Cosine similarity: the dot product with lengths divided out</dt>
              <dd className="m-0">
                cos θ = a·b ÷ (|a| × |b|) = <strong data-testid="cos">{c === null ? 'undefined' : fmt(c)}</strong>
                {angle !== null && <span className="text-fd-muted-foreground"> (θ = {fmt(angle, 1)}°)</span>}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-sans text-fd-muted-foreground">Length of b&apos;s shadow on a</dt>
              <dd className="m-0">
                a·b ÷ |a| = <span data-testid="shadow">{proj ? fmt(proj.scalar) : 'undefined'}</span>
              </dd>
            </div>
          </dl>

          <div className="mt-4 flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                className={btn}
                onClick={() => {
                  setA(p.a);
                  setB(p.b);
                }}
              >
                {p.label}
              </button>
            ))}
            <button type="button" className={btn} disabled={!canDouble} onClick={() => setB(doubled)}>
              Double b
            </button>
          </div>

          <figcaption role="status" aria-live="polite" className="mt-3 text-sm">
            {verdict}
          </figcaption>
        </div>
      </div>
    </figure>
  );
}
