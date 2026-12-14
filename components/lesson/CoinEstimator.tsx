'use client';

import { useState } from 'react';
import { betaPdf, mapEstimate, mle, posteriorMean } from '@/lib/bayes';
import { fmt } from '@/lib/linalg2d';
import { NumberField } from './NumberField';

const W = 320;
const H = 170;
const PAD = 14;

const PRIORS = [
  { label: 'No prior (flat)', a: 1, b: 1 },
  { label: 'Weak: probably fair', a: 5, b: 5 },
  { label: 'Strong: almost surely fair', a: 50, b: 50 },
];

const pill = (on: boolean) =>
  `rounded-md border px-3 py-1.5 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring ${
    on ? 'border-fd-foreground bg-fd-accent font-medium' : 'border-fd-foreground/25 hover:bg-fd-accent'
  }`;

/** A curve over p in (0, 1), scaled so its peak touches the top. */
function curve(f: (p: number) => number) {
  const xs = Array.from({ length: 199 }, (_, i) => (i + 1) / 200);
  const ys = xs.map(f);
  const top = Math.max(...ys, 1e-300);
  return xs
    .map((x, i) => `${(PAD + x * (W - 2 * PAD)).toFixed(1)},${(H - PAD - (ys[i] / top) * (H - 2 * PAD)).toFixed(1)}`)
    .join(' ');
}

export function CoinEstimator() {
  const [flips, setFlips] = useState(3);
  const [heads, setHeads] = useState(3);
  const [prior, setPrior] = useState(0);
  const { a, b } = PRIORS[prior];
  const h = Math.min(heads, flips);
  const tails = flips - h;

  const m = mle(h, flips);
  const map = mapEstimate(h, flips, a, b);
  const mean = posteriorMean(h, flips, a, b);
  // Log-likelihood keeps the curve finite for large counts; exponentiate relative to its peak.
  const logLik = (p: number) => h * Math.log(p) + tails * Math.log(1 - p);
  const peak = m === null ? 0 : Math.max(...Array.from({ length: 199 }, (_, i) => logLik((i + 1) / 200)));

  const xAt = (p: number) => PAD + p * (W - 2 * PAD);

  let note: string;
  if (flips === 0) note = 'With no flips there is no data, so MLE has nothing to go on. Only the prior speaks.';
  else if (m === 1 || m === 0)
    note = `MLE says the coin ${m === 1 ? 'always' : 'never'} lands heads, after just ${flips} flip${flips > 1 ? 's' : ''}. ${
      prior === 0 ? 'Pick a prior to see MAP pull that back.' : 'The prior pulls MAP back towards 0.5.'
    }`;
  else if (prior === 0) note = 'With a flat prior, MAP and MLE are the same number. A prior only matters when it is not flat.';
  else note = 'Add more flips with the same share of heads: the data outweighs the prior and MAP moves towards MLE.';

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">
        Estimate a coin’s chance of heads from a few flips. The <span className="font-semibold">dark curve</span> is the
        likelihood, the <span className="font-semibold text-done">green curve</span> the prior, and the{' '}
        <span className="font-semibold text-fd-primary">orange curve</span> the posterior (prior × likelihood). Each curve is
        scaled to the same height.
      </p>

      <div className="mt-3 grid gap-4 sm:grid-cols-[minmax(0,22rem)_1fr]">
        <div>
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Likelihood, prior and posterior for ${h} heads in ${flips} flips`} className="w-full rounded-md border border-fd-border bg-fd-background">
            <line x1={PAD} y1={H - PAD} x2={W - PAD} y2={H - PAD} stroke="var(--color-fd-muted-foreground)" strokeWidth={0.8} />
            {[0, 0.5, 1].map((t) => (
              <text key={t} x={xAt(t)} y={H - 2} fontSize={9} textAnchor="middle" fill="var(--color-fd-muted-foreground)">
                {t}
              </text>
            ))}
            <polyline points={curve((p) => betaPdf(p, a, b))} fill="none" stroke="var(--color-done)" strokeWidth={2} strokeDasharray={prior === 0 ? '5 4' : undefined} />
            {m !== null && <polyline points={curve((p) => Math.exp(logLik(p) - peak))} fill="none" stroke="var(--color-fd-foreground)" strokeWidth={2} />}
            <polyline points={curve((p) => betaPdf(p, h + a, tails + b))} fill="none" stroke="var(--color-fd-primary)" strokeWidth={2.5} />
            {map !== null && <line x1={xAt(map)} y1={PAD} x2={xAt(map)} y2={H - PAD} stroke="var(--color-fd-primary)" strokeDasharray="3 3" />}
          </svg>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <label className="text-sm font-medium">
              Flips
              <NumberField label="Flips" value={flips} step={1} min={0} max={500} onChange={(v) => setFlips(Math.round(v))} className="mt-1" />
            </label>
            <label className="text-sm font-medium">
              Heads
              <NumberField label="Heads" value={h} step={1} min={0} max={flips} onChange={(v) => setHeads(Math.round(v))} className="mt-1" />
            </label>
          </div>
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Prior">
            {PRIORS.map((p, i) => (
              <button key={p.label} type="button" aria-pressed={i === prior} className={pill(i === prior)} onClick={() => setPrior(i)}>
                {p.label}
              </button>
            ))}
          </div>
          <dl className="m-0 mt-4 grid gap-2 font-mono text-sm tabular-nums">
            <div>
              <dt className="font-sans text-xs text-fd-muted-foreground">MLE: heads ÷ flips</dt>
              <dd className="m-0" data-testid="mle">{m === null ? 'undefined' : fmt(m, 3)}</dd>
            </div>
            <div>
              <dt className="font-sans text-xs text-fd-muted-foreground">MAP: peak of the posterior, (heads + a − 1) ÷ (flips + a + b − 2), prior Beta({a}, {b})</dt>
              <dd className="m-0" data-testid="map">{map === null ? 'undefined' : fmt(map, 3)}</dd>
            </div>
            <div>
              <dt className="font-sans text-xs text-fd-muted-foreground">Posterior mean: (heads + a) ÷ (flips + a + b)</dt>
              <dd className="m-0" data-testid="mean">{fmt(mean, 3)}</dd>
            </div>
          </dl>
          <figcaption role="status" aria-live="polite" className="mt-3 text-sm">
            {note}
          </figcaption>
        </div>
      </div>
    </figure>
  );
}
