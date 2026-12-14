// Shared drawing pieces for the 2D widgets in lesson 1.1.
// The plane runs from -R to R on both axes. SVG's y axis points down, so every point is drawn at (x, -y).

import type { ReactNode, Ref } from 'react';
import type { Vec2 } from '@/lib/linalg2d';

export const R = 5;

export const sx = (v: Vec2) => v[0];
export const sy = (v: Vec2) => -v[1];

export function Plane({
  children,
  label,
  svgRef,
  onPointerMove,
  onPointerUp,
}: {
  children: ReactNode;
  label: string;
  svgRef?: Ref<SVGSVGElement>;
  onPointerMove?: (e: React.PointerEvent<SVGSVGElement>) => void;
  onPointerUp?: (e: React.PointerEvent<SVGSVGElement>) => void;
}) {
  const ticks = Array.from({ length: 2 * R - 1 }, (_, i) => i - (R - 1));
  return (
    <svg
      ref={svgRef}
      viewBox={`${-R} ${-R} ${2 * R} ${2 * R}`}
      role="img"
      aria-label={label}
      className="aspect-square w-full touch-none select-none rounded-md border border-fd-border bg-fd-background"
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <g stroke="var(--color-fd-border)" strokeWidth={0.03}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={t} y1={-R} x2={t} y2={R} />
            <line x1={-R} y1={t} x2={R} y2={t} />
          </g>
        ))}
      </g>
      <g stroke="var(--color-fd-muted-foreground)" strokeWidth={0.04}>
        <line x1={-R} y1={0} x2={R} y2={0} />
        <line x1={0} y1={-R} x2={0} y2={R} />
      </g>
      {children}
    </svg>
  );
}

/** An arrow from `from` to `to`, with a filled head. */
export function Arrow({
  to,
  from = [0, 0],
  color,
  width = 0.09,
  dashed = false,
  opacity = 1,
}: {
  to: Vec2;
  from?: Vec2;
  color: string;
  width?: number;
  dashed?: boolean;
  opacity?: number;
}) {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const len = Math.hypot(dx, dy);
  if (len < 1e-9) return null;
  const ux = dx / len;
  const uy = dy / len;
  const head = Math.min(0.38, len * 0.45);
  // The shaft stops at the base of the head so the tip stays sharp.
  const base: Vec2 = [to[0] - ux * head, to[1] - uy * head];
  const left: Vec2 = [base[0] - uy * head * 0.5, base[1] + ux * head * 0.5];
  const right: Vec2 = [base[0] + uy * head * 0.5, base[1] - ux * head * 0.5];
  return (
    <g opacity={opacity}>
      <line
        x1={sx(from)}
        y1={sy(from)}
        x2={sx(base)}
        y2={sy(base)}
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
        strokeDasharray={dashed ? '0.18 0.14' : undefined}
      />
      <polygon points={[to, left, right].map((p) => `${sx(p)},${sy(p)}`).join(' ')} fill={color} />
    </g>
  );
}

/** A text label placed just past the tip of a vector. */
export function TipLabel({ at, children, color }: { at: Vec2; children: ReactNode; color: string }) {
  const len = Math.hypot(at[0], at[1]) || 1;
  const p: Vec2 = [at[0] + (at[0] / len) * 0.75, at[1] + (at[1] / len) * 0.75];
  return (
    <text
      x={sx(p)}
      y={sy(p)}
      fill={color}
      fontSize={0.5}
      fontWeight={600}
      textAnchor="middle"
      dominantBaseline="middle"
      className="font-mono"
    >
      {children}
    </text>
  );
}

export const A_COLOR = 'var(--color-fd-primary)';
export const B_COLOR = 'var(--color-done)';
