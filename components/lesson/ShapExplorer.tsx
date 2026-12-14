'use client';

import { useId, useMemo, useState } from 'react';
import { SHAP_BACKGROUND, SHAP_FEATURES, churnRisk, shapley, shapleySteps } from '@/lib/shapley';

const SHORT = ['logins', 'tenure', 'tickets'];
const W = 460;
const ROW = 34;
const LEFT = 120;
const RIGHT = 16;
const sx = (v: number) => LEFT + (v / 80) * (W - LEFT - RIGHT);
const signed = (v: number) => `${v >= 0 ? '+' : '−'}${Math.abs(v).toFixed(2).replace(/\.?0+$/, '')}`;
const num = (v: number) => v.toFixed(2).replace(/\.?0+$/, '');
const setName = (members: number[]) => (members.length ? `{${members.map((j) => SHORT[j]).join(', ')}}` : '{ } (none)');

export function ShapExplorer() {
  const id = useId();
  const [x, setX] = useState([2, 5, 4]);
  const [focus, setFocus] = useState(0);
  const r = useMemo(() => shapley(churnRisk, x, SHAP_BACKGROUND), [x]);
  const steps = useMemo(() => shapleySteps(churnRisk, x, SHAP_BACKGROUND, focus), [x, focus]);
  const ranges: [number, number][] = [
    [0, 30],
    [1, 48],
    [0, 6],
  ];

  // Waterfall: base, then each feature's push, then the prediction.
  let running = r.base;
  const bars = r.values.map((v, i) => {
    const from = running;
    running += v;
    return { i, from, to: running, v };
  });
  const height = ROW * (bars.length + 2) + 24;
  const interaction = x[0] < 5 && x[1] < 12;

  const note = `${r.base}% (average) ${r.values.map((v, i) => `${signed(v)} ${SHORT[i]}`).join(' ')} = ${num(r.prediction)}%, this customer's predicted risk.${
    interaction
      ? ' The +20 term needs both few logins and a short tenure, so Shapley splits its credit between those two features.'
      : ''
  }`;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">
        A tiny churn model with three features:{' '}
        <span className="font-mono text-xs">
          risk = 8 + 30 if logins &lt; 5, + 12 if tickets ≥ 3, + 20 if logins &lt; 5 and tenure &lt; 12
        </span>{' '}
        (in %). Pick a customer; the widget computes exact SHAP values by trying every combination of features.
      </p>
      <div className="mt-3 grid gap-4 lg:grid-cols-[minmax(0,18rem)_1fr]">
        <div className="min-w-0">
          {SHAP_FEATURES.map((name, i) => (
            <label key={name} htmlFor={`${id}-${i}`} className="mt-2 flex items-center gap-2 text-sm first:mt-0">
              <span className="w-32">{name}</span>
              <input
                id={`${id}-${i}`}
                type="range"
                min={ranges[i][0]}
                max={ranges[i][1]}
                value={x[i]}
                onChange={(e) => {
                  const v = Number(e.currentTarget.value);
                  setX((old) => old.map((o, j) => (j === i ? v : o)));
                }}
                className="min-w-0 flex-1 accent-fd-primary"
              />
              <span className="w-8 text-right font-mono tabular-nums">{x[i]}</span>
            </label>
          ))}
          <dl className="m-0 mt-4 grid grid-cols-2 gap-3 font-mono text-sm tabular-nums">
            <div>
              <dt className="font-sans text-xs text-fd-muted-foreground">Base value (average)</dt>
              <dd className="m-0 text-base">{r.base}%</dd>
            </div>
            <div>
              <dt className="font-sans text-xs text-fd-muted-foreground">This customer</dt>
              <dd className="m-0 text-base" data-testid="prediction">
                {num(r.prediction)}%
              </dd>
            </div>
          </dl>
          <details className="mt-3 text-xs">
            <summary className="cursor-pointer">The eight background customers</summary>
            <table className="mt-2 w-full font-mono tabular-nums">
              <thead>
                <tr className="text-left text-fd-muted-foreground">
                  <th className="font-normal">logins</th>
                  <th className="font-normal">tenure</th>
                  <th className="font-normal">tickets</th>
                  <th className="font-normal">risk</th>
                </tr>
              </thead>
              <tbody>
                {SHAP_BACKGROUND.map((z, k) => (
                  <tr key={k}>
                    {z.map((v, j) => (
                      <td key={j}>{v}</td>
                    ))}
                    <td>{churnRisk(z)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </div>
        <div className="min-w-0">
          <svg viewBox={`0 0 ${W} ${height}`} role="img" aria-label={`SHAP waterfall: base ${r.base}%, prediction ${num(r.prediction)}%`} className="w-full rounded border border-fd-border bg-fd-background">
            {[0, 20, 40, 60, 80].map((t) => (
              <g key={t}>
                <line x1={sx(t)} x2={sx(t)} y1={4} y2={height - 16} stroke="var(--color-fd-border)" />
                <text x={sx(t)} y={height - 4} textAnchor="middle" fontSize={10} fill="var(--color-fd-muted-foreground)">
                  {t}%
                </text>
              </g>
            ))}
            <text x={8} y={ROW / 2 + 8} fontSize={12} fill="var(--color-fd-foreground)">
              Base
            </text>
            <rect x={sx(0)} y={ROW / 2} width={sx(r.base) - sx(0)} height={ROW - 14} fill="var(--color-fd-muted-foreground)" fillOpacity={0.35} />
            {bars.map((b, k) => {
              const y = ROW * (k + 1) + ROW / 2;
              const lo = Math.min(b.from, b.to);
              return (
                <g key={b.i}>
                  <text x={8} y={y + 8} fontSize={12} fill="var(--color-fd-foreground)">
                    {SHORT[b.i]} = {x[b.i]}
                  </text>
                  <rect x={sx(lo)} y={y} width={Math.max(1, Math.abs(sx(b.to) - sx(b.from)))} height={ROW - 14} fill={b.v >= 0 ? 'var(--color-fd-primary)' : 'var(--color-fd-foreground)'} fillOpacity={b.v >= 0 ? 0.75 : 0.45} />
                  <text x={sx(Math.max(b.from, b.to)) + 4} y={y + 13} fontSize={11} fill="var(--color-fd-foreground)" data-testid={`shap-${SHORT[b.i]}`}>
                    {signed(b.v)}
                  </text>
                </g>
              );
            })}
            <text x={8} y={ROW * (bars.length + 1) + ROW / 2 + 8} fontSize={12} fontWeight={600} fill="var(--color-fd-foreground)">
              Prediction
            </text>
            <rect x={sx(0)} y={ROW * (bars.length + 1) + ROW / 2} width={sx(r.prediction) - sx(0)} height={ROW - 14} fill="var(--color-fd-muted-foreground)" fillOpacity={0.6} />
          </svg>
          <div className="mt-3 grid gap-3 text-xs sm:grid-cols-2">
            <div>
              <p className="m-0 font-semibold">Every coalition</p>
              <p className="m-0 mt-1 text-fd-muted-foreground">
                Features in the coalition keep this customer&apos;s values; the rest are filled in from each background customer,
                and the predictions are averaged.
              </p>
              <table className="mt-2 w-full font-mono tabular-nums">
                <tbody>
                  {r.coalitions.map((c) => (
                    <tr key={c.members.join()}>
                      <td>{setName(c.members)}</td>
                      <td className="text-right">{num(c.value)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div>
              <label htmlFor={`${id}-f`} className="flex items-center gap-2 font-semibold">
                <span>Show the working for</span>
                <select id={`${id}-f`} value={focus} onChange={(e) => setFocus(Number(e.currentTarget.value))} className="rounded border border-fd-border bg-fd-background px-1 py-0.5 font-normal">
                  {SHORT.map((s, i) => (
                    <option key={s} value={i}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>
              <table className="mt-2 w-full font-mono tabular-nums">
                <thead>
                  <tr className="text-left text-fd-muted-foreground">
                    <th className="font-normal">add to</th>
                    <th className="font-normal">change</th>
                    <th className="font-normal">weight</th>
                  </tr>
                </thead>
                <tbody>
                  {steps.map((s) => (
                    <tr key={s.without.join()}>
                      <td>{setName(s.without)}</td>
                      <td>{signed(s.after - s.before)}</td>
                      <td>{s.weight === 1 / 3 ? '1/3' : '1/6'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="m-0 mt-1" data-testid="working-total">
                Weighted sum: {signed(r.values[focus])} = the SHAP value for {SHORT[focus]}.
              </p>
            </div>
          </div>
        </div>
      </div>
      <figcaption role="status" aria-live="polite" className="mt-3 text-sm">
        {note}
      </figcaption>
    </figure>
  );
}
