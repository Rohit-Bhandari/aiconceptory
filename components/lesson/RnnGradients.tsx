'use client';

import { useEffect, useMemo, useState } from 'react';
import { lstmGrad, meanForget, rnnGrad } from '@/lib/rnn-grad';

const INTRO =
  'How much does the last output of a recurrent network depend on each earlier input? The chart shows the size of the gradient that reaches input t from the output at the final step, for a plain RNN and an LSTM with the same 16 hidden units and the same input sequence (random, untrained weights). Log scale: each grid line is a factor of 10⁵.';

const BLUE = '#2563eb';
const VIOLET = '#7c3aed';
const FLOOR = -40;
const TOP = 10;
const W = 620;
const H = 260;
const X0 = 44;

const sup = (n: number) =>
  String(n)
    .split('')
    .map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'['0123456789'.indexOf(c)] ?? (c === '-' ? '⁻' : c))
    .join('');
const pow = (v: number) => {
  if (v === 0 || !Number.isFinite(Math.log10(v))) return '0';
  const e = Math.floor(Math.log10(v));
  const m = v / 10 ** e;
  return e >= -2 && e <= 2 ? v.toPrecision(2) : `${m.toFixed(1)} × 10${sup(e)}`;
};

/**
 * Computed in the browser after the page loads: exp and tanh can differ in the last bit between
 * JavaScript engines, which would make the server and browser text differ for tiny gradients.
 */
export function RnnGradients() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (mounted) return <Explorer />;
  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">{INTRO}</p>
      <p role="status" className="m-0 mt-3 text-sm text-fd-muted-foreground">
        Computing gradients…
      </p>
    </figure>
  );
}

function Explorer() {
  const [T, setT] = useState(100);
  const [scale, setScale] = useState(1);
  const [fb, setFb] = useState(0);
  const rnn = useMemo(() => rnnGrad(scale, T), [scale, T]);
  const lstm = useMemo(() => lstmGrad(fb, T), [fb, T]);
  const forget = useMemo(() => meanForget(fb, T), [fb, T]);

  const lg = (v: number) => Math.max(FLOOR, Math.min(TOP, v > 0 ? Math.log10(v) : FLOOR));
  const x = (t: number) => X0 + (t / Math.max(1, T - 1)) * (W - X0 - 10);
  const y = (v: number) => 12 + ((TOP - lg(v)) / (TOP - FLOOR)) * (H - 40);
  const path = (g: number[]) => g.map((v, t) => `${t ? 'L' : 'M'}${x(t).toFixed(1)},${y(v).toFixed(1)}`).join(' ');

  const ratio = (g: number[]) => g[0] / g[T - 1];
  const r = ratio(rnn);
  const l = ratio(lstm);
  const describe = (q: number) => (q > 10 ? 'explodes' : q < 1e-3 ? 'vanishes' : 'survives');

  let verdict: string;
  if (r > 10)
    verdict = `With the recurrent weights scaled by ${scale.toFixed(1)}, the RNN's gradient grows as it goes back in time: the first input gets ${pow(r)} times the gradient of the last. Training steps would be dominated by the oldest inputs and blow up; gradient clipping is the usual patch.`;
  else if (r < 1e-3)
    verdict = `The RNN's gradient shrinks by a roughly constant factor at every step, so the first input gets only ${pow(r)} of the gradient of the last. The network cannot learn that the output depends on something ${T} steps back.`;
  else verdict = `Near a scale of 1 the RNN keeps more of its gradient over ${T} steps (first ÷ last = ${pow(r)}), but it sits on a knife edge between vanishing and exploding, and training moves the weights off it.`;
  verdict += ` The LSTM's average forget gate is ${forget.toFixed(2)}: the cell state keeps that fraction of itself each step, so its gradient ${describe(l)} (first ÷ last = ${pow(l)}).`;
  if (forget > 0.95) verdict += ' A forget gate near 1 is why LSTMs can carry information over long gaps, and why their forget bias is often initialised to 1 or more.';

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">{INTRO}</p>
      <div className="mt-3 grid gap-3 text-sm sm:grid-cols-3">
        <label className="flex flex-col gap-1">
          <span>
            Sequence length: <span className="font-mono tabular-nums">{T}</span>
          </span>
          <select value={T} onChange={(e) => setT(Number(e.currentTarget.value))} className="rounded border border-fd-border bg-fd-background px-2 py-1">
            {[10, 30, 50, 100].map((n) => (
              <option key={n} value={n}>
                {n} steps
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span>
            RNN recurrent weight scale: <span className="font-mono tabular-nums" data-testid="scale">{scale.toFixed(1)}</span>
          </span>
          <input type="range" min={0.5} max={2} step={0.1} value={scale} onChange={(e) => setScale(Number(e.currentTarget.value))} className="accent-fd-primary" />
        </label>
        <label className="flex flex-col gap-1">
          <span>
            LSTM forget-gate bias: <span className="font-mono tabular-nums" data-testid="fbias">{fb.toFixed(1)}</span>
          </span>
          <input type="range" min={-2} max={6} step={0.5} value={fb} onChange={(e) => setFb(Number(e.currentTarget.value))} className="accent-fd-primary" />
        </label>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Gradient size reaching each input step, log scale, for the RNN and the LSTM" className="mt-3 w-full rounded border border-fd-border bg-fd-background">
        {[10, 5, 0, -5, -10, -15, -20, -25, -30, -35, -40].map((e) => (
          <g key={e}>
            <line x1={X0} x2={W - 10} y1={y(10 ** e)} y2={y(10 ** e)} stroke="var(--color-fd-border)" />
            {e % 10 === 0 && (
              <text x={X0 - 4} y={y(10 ** e) + 4} fontSize={10} textAnchor="end" fill="var(--color-fd-muted-foreground)">
                {e === 0 ? '1' : `1e${e}`}
              </text>
            )}
          </g>
        ))}
        <path d={path(rnn)} fill="none" stroke={BLUE} strokeWidth={2} />
        <path d={path(lstm)} fill="none" stroke={VIOLET} strokeWidth={2} strokeDasharray="6 3" />
        <text x={X0} y={H - 8} fontSize={10} fill="var(--color-fd-muted-foreground)">
          step 1 (oldest input)
        </text>
        <text x={W - 10} y={H - 8} fontSize={10} textAnchor="end" fill="var(--color-fd-muted-foreground)">
          step {T} (newest)
        </text>
      </svg>
      <p className="m-0 mt-1 text-xs text-fd-muted-foreground">
        Solid blue: plain RNN (tanh). Dashed violet: LSTM. Values below 10⁻⁴⁰ are drawn on the bottom line.
      </p>

      <dl className="m-0 mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-xs text-fd-muted-foreground">RNN: gradient at step 1 ÷ step {T}</dt>
          <dd className="m-0 font-mono tabular-nums" data-testid="rnn-ratio">{pow(r)}</dd>
        </div>
        <div>
          <dt className="text-xs text-fd-muted-foreground">LSTM: gradient at step 1 ÷ step {T}</dt>
          <dd className="m-0 font-mono tabular-nums" data-testid="lstm-ratio">{pow(l)}</dd>
        </div>
        <div>
          <dt className="text-xs text-fd-muted-foreground">LSTM average forget gate</dt>
          <dd className="m-0 font-mono tabular-nums" data-testid="forget">{forget.toFixed(2)}</dd>
        </div>
      </dl>
      <p role="status" aria-live="polite" className="m-0 mt-3 text-sm">
        {verdict}
      </p>
    </figure>
  );
}
