'use client';

import { useId, useState } from 'react';
import { crossEntropy, entropy, kl, normalize } from '@/lib/info';

const LABELS = ['A', 'B', 'C', 'D'];

const PRESETS: { label: string; p: number[]; q: number[] }[] = [
  { label: 'Model matches the truth', p: [50, 25, 12.5, 12.5], q: [50, 25, 12.5, 12.5] },
  { label: 'Uniform model', p: [50, 25, 12.5, 12.5], q: [25, 25, 25, 25] },
  { label: 'Overconfident model', p: [50, 25, 12.5, 12.5], q: [97, 1, 1, 1] },
  { label: 'Model rules out D', p: [50, 25, 12.5, 12.5], q: [60, 25, 15, 0] },
  { label: 'A single label (one-hot)', p: [100, 0, 0, 0], q: [70, 10, 10, 10] },
];

const btn =
  'rounded-md border border-fd-foreground/25 px-3 py-1.5 text-sm hover:bg-fd-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring';

const bits = (x: number) => (Number.isFinite(x) ? x.toFixed(3) : '∞');

export function EntropyExplorer() {
  const id = useId();
  const [pw, setPw] = useState([50, 25, 12.5, 12.5]);
  const [qw, setQw] = useState([70, 10, 10, 10]);
  const p = normalize(pw);
  const q = normalize(qw);

  const h = entropy(p);
  const ce = crossEntropy(p, q);
  const forward = kl(p, q);
  const reverse = kl(q, p);

  const set = (which: 'p' | 'q', i: number, v: number) =>
    (which === 'p' ? setPw : setQw)((prev) => prev.map((x, j) => (j === i ? v : x)));

  const W = 320;
  const H = 130;
  const groupW = W / 4;

  let note: string;
  if (!Number.isFinite(forward))
    note = 'The model gives probability 0 to an outcome that really happens. log(0) is −∞, so the cross-entropy and KL(p ‖ q) are infinite: one such example would make the loss blow up. This is why models never output exact zeros.';
  else if (forward < 1e-9) note = 'q equals p, so KL(p ‖ q) is 0 and the cross-entropy equals the entropy: the lowest loss any model can reach on this data.';
  else if (p.filter((x) => x > 0).length === 1)
    note = `With a one-hot label the entropy is 0, so cross-entropy and KL are the same: −log₂ q(true class) = ${bits(ce)} bits. This is the classification loss.`;
  else
    note = `The model wastes ${bits(forward)} extra bits per outcome on average. Note that KL(p ‖ q) and KL(q ‖ p) differ: KL is not a distance.`;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">
        A true distribution <span className="font-semibold text-done">p</span> over four outcomes, and a model’s guess{' '}
        <span className="font-semibold text-fd-primary">q</span>. Move the sliders (they are rescaled to add up to 1) or pick
        a preset, and watch the costs in bits.
      </p>

      <div className="mt-3 grid gap-4 sm:grid-cols-[minmax(0,20rem)_1fr]">
        <div>
          <svg viewBox={`0 0 ${W} ${H + 18}`} role="img" aria-label="Bar chart of p and q for outcomes A to D" className="w-full">
            {LABELS.map((l, i) => {
              const x = i * groupW + 12;
              const bw = (groupW - 24) / 2;
              return (
                <g key={l}>
                  <rect x={x} y={H - p[i] * H} width={bw} height={p[i] * H} fill="var(--color-done)" />
                  <rect x={x + bw} y={H - q[i] * H} width={bw} height={q[i] * H} fill="var(--color-fd-primary)" />
                  <text x={x + bw} y={H + 14} fontSize={11} textAnchor="middle" fill="var(--color-fd-muted-foreground)">
                    {l}
                  </text>
                </g>
              );
            })}
            <line x1={0} y1={H} x2={W} y2={H} stroke="var(--color-fd-muted-foreground)" strokeWidth={0.8} />
          </svg>

          <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1">
            {(['p', 'q'] as const).map((which) => (
              <fieldset key={which} className="m-0 min-w-0 border-0 p-0">
                <legend className={`font-mono text-sm font-semibold ${which === 'p' ? 'text-done' : 'text-fd-primary'}`}>{which}</legend>
                {LABELS.map((l, i) => {
                  const w = which === 'p' ? pw : qw;
                  const probs = which === 'p' ? p : q;
                  return (
                    <label key={l} htmlFor={`${id}-${which}-${l}`} className="mt-1 flex items-center gap-2 text-xs">
                      <span className="w-3 font-mono">{l}</span>
                      <input
                        id={`${id}-${which}-${l}`}
                        aria-label={`${which} weight for ${l}`}
                        type="range"
                        min={0}
                        max={100}
                        step={0.5}
                        value={w[i]}
                        onChange={(e) => set(which, i, Number(e.currentTarget.value))}
                        className={`min-w-0 flex-1 ${which === 'p' ? 'accent-done' : 'accent-fd-primary'}`}
                      />
                      <span className="w-9 text-right font-mono tabular-nums">{probs[i].toFixed(2)}</span>
                    </label>
                  );
                })}
              </fieldset>
            ))}
          </div>
        </div>

        <div className="min-w-0">
          <dl className="m-0 grid gap-2 font-mono text-sm tabular-nums">
            <div>
              <dt className="font-sans text-xs text-fd-muted-foreground">Entropy H(p): the unavoidable uncertainty</dt>
              <dd className="m-0" data-testid="h">{bits(h)} bits</dd>
            </div>
            <div>
              <dt className="font-sans text-xs text-fd-muted-foreground">Cross-entropy H(p, q): the cost of coding p with the model q (the loss)</dt>
              <dd className="m-0" data-testid="ce">{bits(ce)} bits</dd>
            </div>
            <div>
              <dt className="font-sans text-xs text-fd-muted-foreground">KL(p ‖ q) = H(p, q) − H(p): the extra cost of the wrong model</dt>
              <dd className="m-0" data-testid="kl">{bits(forward)} bits</dd>
            </div>
            <div>
              <dt className="font-sans text-xs text-fd-muted-foreground">KL(q ‖ p): the other direction, usually different</dt>
              <dd className="m-0" data-testid="kl-rev">{bits(reverse)} bits</dd>
            </div>
          </dl>
          <div className="mt-4 flex flex-wrap gap-2">
            {PRESETS.map((pr) => (
              <button
                key={pr.label}
                type="button"
                className={btn}
                onClick={() => {
                  setPw(pr.p);
                  setQw(pr.q);
                }}
              >
                {pr.label}
              </button>
            ))}
          </div>
          <figcaption role="status" aria-live="polite" className="mt-3 text-sm">
            {note}
          </figcaption>
        </div>
      </div>
    </figure>
  );
}
