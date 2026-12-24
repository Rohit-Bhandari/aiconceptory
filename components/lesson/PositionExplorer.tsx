'use client';

import { useState } from 'react';
import { applyRope, dot, ropeSpeeds, sinusoidal } from '@/lib/transformer';

const BLUE = '#2563eb';
const VIOLET = '#7c3aed';
const D = 8;
const Q = [1, 0.2, 0.8, 0.5, 0.9, -0.3, 0.7, 0.6];
const K = [0.9, 0.4, 0.6, 0.7, 1, 0.1, 0.8, 0.3];
const POSITIONS = 32;
const DIMS = 32;
const TABLE = Array.from({ length: POSITIONS }, (_, p) => sinusoidal(p, DIMS));

function Dial({ q, k, title }: { q: number[]; k: number[]; title: string }) {
  const tip = ([x, y]: number[]) => [40 + 32 * (x / Math.hypot(...Q.slice(0, 2)) / 1.15), 40 - 32 * (y / Math.hypot(...Q.slice(0, 2)) / 1.15)];
  const [qx, qy] = tip(q);
  const [kx, ky] = tip(k);
  return (
    <div className="text-center text-xs">
      <svg viewBox="0 0 80 80" className="h-auto w-full max-w-24" role="img" aria-label={title}>
        <circle cx={40} cy={40} r={34} fill="none" stroke="currentColor" opacity={0.25} />
        <line x1={40} y1={40} x2={qx} y2={qy} stroke={BLUE} strokeWidth={3} strokeLinecap="round" />
        <line x1={40} y1={40} x2={kx} y2={ky} stroke={VIOLET} strokeWidth={3} strokeLinecap="round" />
      </svg>
      <span className="text-fd-muted-foreground">{title}</span>
    </div>
  );
}

export function PositionExplorer() {
  const [m, setM] = useState(10);
  const [gap, setGap] = useState(2);
  const [row, setRow] = useState(5);
  const n = m - gap;
  const q = applyRope(Q, m);
  const k = applyRope(K, n);
  const speeds = ropeSpeeds(D);

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="min-w-0">
          <p className="m-0 text-sm font-semibold">Sinusoidal: added to the token vector</p>
          <p className="m-0 mt-1 text-sm">Each row is one position&apos;s encoding (32 numbers). Left columns flicker quickly, right columns barely change.</p>
          <svg viewBox={`0 0 ${DIMS * 8} ${POSITIONS * 6}`} className="mt-2 h-auto w-full" role="img" aria-label="Sinusoidal position encodings for 32 positions and 32 dimensions">
            {TABLE.map((r, p) =>
              r.map((x, i) => <rect key={`${p}-${i}`} x={i * 8} y={p * 6} width={8} height={6} fill={x > 0 ? BLUE : VIOLET} opacity={Math.round(Math.abs(x) * 90) / 100} />),
            )}
            <rect x={0} y={row * 6} width={DIMS * 8} height={6} fill="none" stroke="currentColor" strokeWidth={1} />
          </svg>
          <label className="mt-2 flex items-center gap-2 text-sm">
            <span>Position</span>
            <input aria-label="Position" type="range" min={0} max={POSITIONS - 1} value={row} onChange={(e) => setRow(Number(e.currentTarget.value))} className="min-w-0 flex-1 accent-fd-primary" />
            <span className="w-6 tabular-nums">{row}</span>
          </label>
          <p className="m-0 mt-1 text-xs tabular-nums text-fd-muted-foreground" data-testid="pe-row">
            First four numbers: {TABLE[row].slice(0, 4).map((x) => x.toFixed(2).replace('-', '−')).join(', ')}. Blue is positive, violet negative.
          </p>
        </div>

        <div className="min-w-0">
          <p className="m-0 text-sm font-semibold">RoPE: rotates queries and keys</p>
          <p className="m-0 mt-1 text-sm">
            An 8-number <span style={{ color: BLUE }}>query</span> and <span style={{ color: VIOLET }}>key</span>, drawn as four pairs. Each pair turns with the
            position, ten times slower than the pair before it.
          </p>
          <div className="mt-2 grid grid-cols-4 gap-2">
            {speeds.map((s, i) => (
              <Dial key={i} q={q.slice(2 * i, 2 * i + 2)} k={k.slice(2 * i, 2 * i + 2)} title={`${Number(s.toPrecision(1))} rad per step`} />
            ))}
          </div>
          <label className="mt-2 flex items-center gap-2 text-sm">
            <span className="w-28 shrink-0">Query position</span>
            <input aria-label="Query position" type="range" min={10} max={200} value={m} onChange={(e) => setM(Number(e.currentTarget.value))} className="min-w-0 flex-1 accent-fd-primary" />
            <span className="w-8 tabular-nums">{m}</span>
          </label>
          <label className="mt-1 flex items-center gap-2 text-sm">
            <span className="w-28 shrink-0">Key is behind by</span>
            <input aria-label="Key is behind by" type="range" min={0} max={5} value={gap} onChange={(e) => setGap(Number(e.currentTarget.value))} className="min-w-0 flex-1 accent-fd-primary" />
            <span className="w-8 tabular-nums">{gap}</span>
          </label>
          <p className="m-0 mt-2 text-sm tabular-nums">
            Query at {m}, key at {n}: score{' '}
            <strong data-testid="rope-score">{dot(q, k).toFixed(4).replace('-', '−')}</strong>
          </p>
          <p role="status" className="m-0 mt-1 text-sm">
            Move the query position: every arrow turns, but the score stays the same, because both arrows of a pair turn together. Change the distance and the
            score changes. The score depends only on how far apart the tokens are.
          </p>
        </div>
      </div>
    </figure>
  );
}
