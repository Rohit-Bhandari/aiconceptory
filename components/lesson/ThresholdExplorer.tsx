'use client';

import { useId, useMemo, useState } from 'react';
import {
  averagePrecision,
  confusion,
  cost,
  costOptimalThreshold,
  curves,
  metrics,
  posterior,
  rocAuc,
} from '@/lib/threshold';

const PREVALENCES = [0.5, 0.2, 0.1, 0.05, 0.02, 0.01, 0.001];
const pct = (x: number) => (x >= 0.1 ? `${(x * 100).toFixed(0)}%` : x >= 0.01 ? `${(x * 100).toFixed(1)}%` : `${(x * 100).toFixed(2)}%`);
const f3 = (x: number) => x.toFixed(3);
const int = (x: number) => Math.round(x).toLocaleString('en-US');

const btn =
  'rounded-md border border-fd-foreground/25 px-3 py-1.5 text-sm hover:bg-fd-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring';

// Score axis for the density plot.
const S0 = -3.5;
const S1 = 5.5;
const W = 320;
const H = 150;
const sx = (s: number) => ((s - S0) / (S1 - S0)) * W;
const pdf = (x: number) => Math.exp(-(x * x) / 2) / Math.sqrt(2 * Math.PI);

interface Props {
  /** "imbalance" starts with rare positives and shows the cost controls (lesson 2.5). */
  focus?: 'imbalance' | 'metrics';
}

export function ThresholdExplorer({ focus = 'metrics' }: Props) {
  const id = useId();
  const imbalance = focus === 'imbalance';
  const [pi, setPi] = useState(PREVALENCES.indexOf(imbalance ? 0.01 : 0.1));
  const [d, setD] = useState(1.5);
  const [t, setT] = useState(1.0);
  const [costFn, setCostFn] = useState(10);
  const [costFp, setCostFp] = useState(1);
  const prevalence = PREVALENCES[pi];

  const c = confusion(d, prevalence, t);
  const m = metrics(c);
  const curve = useMemo(() => curves(d, prevalence), [d, prevalence]);
  const ap = useMemo(() => averagePrecision(d, prevalence), [d, prevalence]);
  const auc = rocAuc(d);
  const prob = posterior(d, prevalence, t);
  const best = costOptimalThreshold(d, prevalence, costFn, costFp);
  const total = cost(c, costFn, costFp);
  const bestTotal = cost(confusion(d, prevalence, best), costFn, costFp);

  // Densities scaled by class size, so the areas show how many people are in each class.
  const peak = Math.max((1 - prevalence) * pdf(0), prevalence * pdf(0));
  const sy = (v: number) => H - 4 - (v / peak) * (H - 12);
  const grid = Array.from({ length: 181 }, (_, i) => S0 + (i * (S1 - S0)) / 180);
  const area = (w: number, mu: number, from: number) => {
    const pts = grid.filter((s) => s >= from);
    if (!pts.length) return '';
    return `M${sx(pts[0]).toFixed(1)},${sy(0)} ` + pts.map((s) => `L${sx(s).toFixed(1)},${sy(w * pdf(s - mu)).toFixed(1)}`).join(' ') + ` L${sx(pts[pts.length - 1]).toFixed(1)},${sy(0)} Z`;
  };
  const line = (w: number, mu: number) => grid.map((s, i) => `${i ? 'L' : 'M'}${sx(s).toFixed(1)},${sy(w * pdf(s - mu)).toFixed(1)}`).join(' ');

  // Small ROC and PR charts.
  const C = 110;
  const cxy = (x: number, y: number) => `${(8 + x * (C - 12)).toFixed(1)},${(C - 8 - y * (C - 12)).toFixed(1)}`;
  const roc = curve.map((p, i) => `${i ? 'L' : 'M'}${cxy(p.fpr, p.recall)}`).join(' ');
  const pr = curve.filter((p) => p.recall > 0.002).map((p, i) => `${i ? 'L' : 'M'}${cxy(p.recall, p.precision)}`).join(' ');

  let note: string;
  if (m.recall < 0.02) note = 'The threshold is so high that almost nobody is flagged. Precision looks fine, but the model finds almost none of the positives.';
  else if (m.precision < 0.2 && prevalence <= 0.05)
    note = `Positives are rare (${pct(prevalence)}), so even this decent model (ROC-AUC ${f3(auc)}) flags mostly false alarms: only ${(m.precision * 100).toFixed(0)}% of flagged people are real positives. Lower the share of positives and watch the ROC curve stay put while the PR curve sinks.`;
  else if (m.accuracy < 1 - prevalence)
    note = `Accuracy is ${(m.accuracy * 100).toFixed(1)}%, worse than the ${((1 - prevalence) * 100).toFixed(1)}% you would get by flagging nobody. Yet this threshold catches ${(m.recall * 100).toFixed(0)}% of positives. Accuracy is the wrong yardstick here.`;
  else note = `Raising the threshold trades recall for precision; lowering it does the opposite. At this point the model's estimated probability of being positive is ${(prob * 100).toFixed(1)}%.`;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">
        A model scores 10,000 people. <span className="font-semibold text-done">Positives</span> tend to score higher than{' '}
        <span className="font-semibold text-fd-primary">negatives</span>, but the two groups overlap. Everyone right of the threshold
        is flagged. Move the threshold, how rare positives are, and how well the model separates the groups.
      </p>

      <div className="mt-3 grid gap-4 sm:grid-cols-[minmax(0,22rem)_1fr]">
        <div>
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Score distributions of negatives and positives with the threshold" className="w-full rounded border border-fd-border">
            <path d={area(1 - prevalence, 0, t)} fill="var(--color-fd-primary)" opacity={0.3} />
            <path d={area(prevalence, d, t)} fill="var(--color-done)" opacity={0.45} />
            <path d={line(1 - prevalence, 0)} fill="none" stroke="var(--color-fd-primary)" strokeWidth={1.5} />
            <path d={line(prevalence, d)} fill="none" stroke="var(--color-done)" strokeWidth={1.5} />
            <line x1={sx(t)} y1={4} x2={sx(t)} y2={H} stroke="var(--color-fd-foreground)" strokeWidth={1.2} strokeDasharray="3 3" />
            <text x={Math.min(sx(t) + 4, W - 60)} y={14} fontSize={10} fill="var(--color-fd-foreground)">
              flagged →
            </text>
          </svg>

          <label htmlFor={`${id}-t`} className="mt-3 flex items-center gap-2 text-sm">
            <span className="w-32">Threshold</span>
            <input id={`${id}-t`} type="range" min={-2} max={4.5} step={0.05} value={t} onChange={(e) => setT(Number(e.currentTarget.value))} className="min-w-0 flex-1 accent-fd-primary" />
            <span className="w-12 text-right font-mono tabular-nums">{t.toFixed(2)}</span>
          </label>
          <label htmlFor={`${id}-p`} className="mt-1 flex items-center gap-2 text-sm">
            <span className="w-32">Share of positives</span>
            <input id={`${id}-p`} type="range" min={0} max={PREVALENCES.length - 1} value={pi} onChange={(e) => setPi(Number(e.currentTarget.value))} className="min-w-0 flex-1 accent-fd-primary" />
            <span className="w-12 text-right font-mono tabular-nums">{pct(prevalence)}</span>
          </label>
          <label htmlFor={`${id}-d`} className="mt-1 flex items-center gap-2 text-sm">
            <span className="w-32">Model separation</span>
            <input id={`${id}-d`} type="range" min={0.5} max={3} step={0.1} value={d} onChange={(e) => setD(Number(e.currentTarget.value))} className="min-w-0 flex-1 accent-fd-primary" />
            <span className="w-12 text-right font-mono tabular-nums">{d.toFixed(1)}</span>
          </label>
        </div>

        <div className="min-w-0">
          <table className="w-full text-center text-xs tabular-nums" aria-label="Confusion matrix per 10,000 people">
            <thead>
              <tr className="text-fd-muted-foreground">
                <th className="font-normal" />
                <th className="py-1 font-normal">Flagged</th>
                <th className="py-1 font-normal">Not flagged</th>
              </tr>
            </thead>
            <tbody className="font-mono">
              <tr>
                <th className="py-1 text-left font-sans font-normal text-done">Positive</th>
                <td data-testid="tp" className="rounded bg-done/15 py-1">{int(c.tp)} TP</td>
                <td data-testid="fn" className="py-1">{int(c.fn)} FN</td>
              </tr>
              <tr>
                <th className="py-1 text-left font-sans font-normal text-fd-primary">Negative</th>
                <td data-testid="fp" className="rounded bg-fd-primary/15 py-1">{int(c.fp)} FP</td>
                <td data-testid="tn" className="py-1">{int(c.tn)} TN</td>
              </tr>
            </tbody>
          </table>

          <dl className="mt-3 grid grid-cols-3 gap-2 font-mono text-sm tabular-nums">
            {[
              ['Precision', 'precision', m.precision],
              ['Recall', 'recall', m.recall],
              ['F1', 'f1', m.f1],
              ['Accuracy', 'accuracy', m.accuracy],
              ['False positive rate', 'fpr', m.fpr],
              ['P(positive) here', 'prob', prob],
            ].map(([label, key, v]) => (
              <div key={key as string}>
                <dt className="font-sans text-xs text-fd-muted-foreground">{label}</dt>
                <dd className="m-0" data-testid={key as string}>
                  {f3(v as number)}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-3 grid grid-cols-2 gap-2">
            {[
              { title: `ROC curve · AUC ${f3(auc)}`, path: roc, x: m.fpr, y: m.recall, xl: 'false positive rate', yl: 'recall' },
              { title: `PR curve · AP ${f3(ap)}`, path: pr, x: m.recall, y: m.precision, xl: 'recall', yl: 'precision' },
            ].map((g) => (
              <figure key={g.title} className="m-0">
                <svg viewBox={`0 0 ${C} ${C}`} role="img" aria-label={g.title} className="w-full">
                  <rect x={8} y={4} width={C - 12} height={C - 12} fill="none" stroke="var(--color-fd-border)" />
                  <path d={g.path} fill="none" stroke="var(--color-done)" strokeWidth={1.5} />
                  <circle cx={8 + g.x * (C - 12)} cy={C - 8 - g.y * (C - 12)} r={3.5} fill="var(--color-fd-foreground)" />
                </svg>
                <figcaption className="text-center text-[11px] text-fd-muted-foreground" data-testid={g.title.startsWith('ROC') ? 'roc-title' : 'pr-title'}>
                  {g.title}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>

      {imbalance && (
        <div className="mt-4 rounded-md border border-fd-border p-3 text-sm">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <label className="flex items-center gap-2">
              Cost of a missed positive
              <input type="number" min={0} value={costFn} onChange={(e) => setCostFn(Math.max(0, Number(e.currentTarget.value) || 0))} className="w-20 rounded border border-fd-border bg-transparent px-2 py-1 font-mono" />
            </label>
            <label className="flex items-center gap-2">
              Cost of a false alarm
              <input type="number" min={0} value={costFp} onChange={(e) => setCostFp(Math.max(0, Number(e.currentTarget.value) || 0))} className="w-20 rounded border border-fd-border bg-transparent px-2 py-1 font-mono" />
            </label>
            <button type="button" className={btn} disabled={!Number.isFinite(best)} onClick={() => setT(Math.min(4.5, Math.max(-2, Math.round(best * 20) / 20)))}>
              Go to the cheapest threshold
            </button>
          </div>
          <p className="m-0 mt-2 font-mono text-xs tabular-nums" data-testid="cost">
            Total cost here: {int(total)}
            {Number.isFinite(best)
              ? ` · cheapest possible: ${int(bestTotal)} at threshold ${best.toFixed(2)} (where P(positive) = ${f3(costFp / (costFp + costFn))})`
              : ' · set both costs above zero to find the cheapest threshold'}
          </p>
        </div>
      )}

      <figcaption role="status" aria-live="polite" className="mt-3 text-sm">
        {note}
      </figcaption>
    </figure>
  );
}
