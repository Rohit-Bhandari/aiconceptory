'use client';

import { useId, useMemo, useState } from 'react';
import { MODELS, SERIES, foldMae, forecast, shuffledKFold, timeSeriesSplit, type Fold, type ModelName } from '@/lib/backtest';

type Split = 'shuffled' | 'expanding' | 'sliding';

const SPLITS: { id: Split; label: string }[] = [
  { id: 'shuffled', label: 'Shuffled 5-fold' },
  { id: 'expanding', label: 'Expanding window' },
  { id: 'sliding', label: 'Sliding window (28 days)' },
];

const N = SERIES.length;
const W = 600;
const H = 190;
const PAD = 26;
const lo = Math.min(...SERIES) - 3;
const hi = Math.max(...SERIES) + 3;
const sx = (t: number) => PAD + (t / (N - 1)) * (W - PAD - 6);
const sy = (v: number) => 8 + ((hi - v) / (hi - lo)) * (H - 30);

function foldsFor(split: Split): Fold[] {
  if (split === 'shuffled') return shuffledKFold(N, 5, 3);
  if (split === 'expanding') return timeSeriesSplit(N, 5, 7);
  return timeSeriesSplit(N, 5, 7, 0, 28);
}

export function BacktestExplorer() {
  const id = useId();
  const [split, setSplit] = useState<Split>('shuffled');
  const [fold, setFold] = useState(0);
  const [model, setModel] = useState<ModelName>('interp');
  const folds = useMemo(() => foldsFor(split), [split]);
  const cur = folds[fold];
  const pred = forecast(SERIES, model, cur.train, cur.test);
  const table = MODELS.map((m) => {
    const per = folds.map((fo) => foldMae(SERIES, m.id, fo));
    return { ...m, now: per[fold], mean: per.reduce((a, b) => a + b, 0) / per.length };
  });
  const best = table.reduce((a, b) => (b.mean < a.mean ? b : a));
  const byId = Object.fromEntries(table.map((r) => [r.id, r.mean])) as Record<ModelName, number>;
  const trainSet = new Set(cur.train);
  const testSet = new Set(cur.test);

  const note =
    split === 'shuffled'
      ? `Shuffled folds put training days on both sides of every test day. "Fill in from neighbours" looks best (mean error ${byId.interp.toFixed(2)}) because it reads the day after the one it predicts, which you never have when you forecast for real. Switch to a forward split to see honest errors.`
      : split === 'expanding'
        ? `Each fold trains on every day before the test week and forecasts the next 7 days. Now "Same day last week" wins (${byId.seasonal.toFixed(2)}) and "Fill in from neighbours" falls to ${byId.interp.toFixed(2)}, exactly the same as "Last value": past the last training day it can only repeat it.`
        : `Like the expanding window, but each fold trains on only the latest 28 days. These simple rules look back at most a week, so their errors do not change (${byId.seasonal.toFixed(2)} for the weekly rule). Models with many parameters can gain or lose from a sliding window when old data stops being relevant.`;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">
        Eighteen weeks of daily demand with a trend, busy weekends and a slow monthly swing. Three simple forecasting rules are tested in five folds. Change how the folds are made and watch the ranking.
      </p>
      <div className="mt-3 flex flex-wrap gap-4 text-sm" role="radiogroup" aria-label="How folds are made">
        {SPLITS.map((s) => (
          <label key={s.id} className="flex items-center gap-2">
            <input type="radio" name={`${id}-split`} checked={split === s.id} onChange={() => { setSplit(s.id); setFold(0); }} className="accent-fd-primary" />
            {s.label}
          </label>
        ))}
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Daily series with fold ${fold + 1}: training days, test days and the forecast from ${MODELS.find((m) => m.id === model)!.label}`} className="mt-3 w-full rounded border border-fd-border bg-fd-background">
        {[60, 70, 80].map((v) => (
          <g key={v}>
            <line x1={PAD} x2={W - 4} y1={sy(v)} y2={sy(v)} stroke="var(--color-fd-border)" />
            <text x={2} y={sy(v) + 4} fontSize={13} fill="var(--color-fd-muted-foreground)">{v}</text>
          </g>
        ))}
        <polyline points={SERIES.map((v, t) => `${sx(t)},${sy(v)}`).join(' ')} fill="none" stroke="var(--color-fd-muted-foreground)" strokeOpacity={0.5} strokeWidth={1} />
        {SERIES.map((v, t) =>
          trainSet.has(t) ? <circle key={t} cx={sx(t)} cy={sy(v)} r={1.8} fill="var(--color-fd-foreground)" /> : null,
        )}
        {cur.test.map((t, j) => (
          <g key={t}>
            <line x1={sx(t)} x2={sx(t)} y1={sy(SERIES[t])} y2={sy(pred[j])} stroke="var(--color-fd-primary)" strokeOpacity={0.5} />
            <circle cx={sx(t)} cy={sy(SERIES[t])} r={2.6} fill="none" stroke="var(--color-fd-primary)" strokeWidth={1.4} />
            <rect x={sx(t) - 2.2} y={sy(pred[j]) - 2.2} width={4.4} height={4.4} fill="var(--color-fd-primary)" />
          </g>
        ))}
        <text x={PAD} y={H - 5} fontSize={13} fill="var(--color-fd-muted-foreground)">Day 1 (Monday)</text>
        <text x={W - 4} y={H - 5} fontSize={13} textAnchor="end" fill="var(--color-fd-muted-foreground)">Day {N}</text>
      </svg>
      <p className="m-0 mt-1 text-xs text-fd-muted-foreground">
        Dark dots: training days. Open circles: test days. Filled squares: the forecast, joined to the truth by its error.
      </p>

      <div className="mt-3 grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <p className="m-0 text-sm">Folds (click one to show it)</p>
          <div className="mt-1 space-y-1">
            {folds.map((fo, i) => {
              const tr = new Set(fo.train);
              const te = new Set(fo.test);
              return (
                <button key={i} type="button" aria-label={`Fold ${i + 1}`} aria-pressed={i === fold} onClick={() => setFold(i)} className={`flex w-full items-center gap-2 rounded px-1 py-0.5 text-xs ${i === fold ? 'bg-fd-accent' : 'hover:bg-fd-accent/60'}`}>
                  <span className="w-10 text-left">Fold {i + 1}</span>
                  <svg viewBox={`0 0 ${N} 6`} preserveAspectRatio="none" className="h-2.5 flex-1" aria-hidden>
                    {SERIES.map((_, t) => (
                      <rect key={t} x={t} y={0} width={1.02} height={6} fill={te.has(t) ? 'var(--color-fd-primary)' : tr.has(t) ? 'var(--color-fd-muted-foreground)' : 'transparent'} fillOpacity={te.has(t) ? 1 : 0.45} />
                    ))}
                  </svg>
                </button>
              );
            })}
          </div>
          <p className="m-0 mt-1 text-xs text-fd-muted-foreground">Grey: training days. Orange: test days. Blank: unused.</p>
        </div>
        <div className="min-w-0">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-xs text-fd-muted-foreground">
                <th className="font-normal">Show</th>
                <th className="font-normal">Rule</th>
                <th className="text-right font-normal">Fold {fold + 1}</th>
                <th className="text-right font-normal">Mean</th>
              </tr>
            </thead>
            <tbody className="font-mono tabular-nums">
              {table.map((r) => (
                <tr key={r.id}>
                  <td>
                    <input type="radio" name={`${id}-model`} aria-label={`Show ${r.label}`} checked={model === r.id} onChange={() => setModel(r.id)} className="accent-fd-primary" />
                  </td>
                  <td className="font-sans">{r.label}</td>
                  <td className="text-right">{r.now.toFixed(2)}</td>
                  <td className={`text-right ${r.id === best.id ? 'font-bold' : ''}`} data-testid={`mae-${r.id}`}>{r.mean.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="m-0 mt-1 text-xs text-fd-muted-foreground">
            Mean absolute error in demand units, lower is better; the best mean is bold. The shown rule predicts each test day from {MODELS.find((m) => m.id === model)!.rule}.
          </p>
        </div>
      </div>

      <figcaption role="status" aria-live="polite" className="mt-3 text-sm">
        {note}
      </figcaption>
    </figure>
  );
}
