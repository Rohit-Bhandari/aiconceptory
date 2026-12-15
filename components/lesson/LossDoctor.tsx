'use client';

import { useId, useState } from 'react';
import { CASES, DIAGNOSES, check, type Diagnosis } from '@/lib/loss-curves';

const W = 320;
const H = 160;
const X0 = 30;
const LMAX = 2.6;

function Chart({ series, max, ticks, label, fmt }: { series: { values: number[]; dashed?: boolean; name: string }[]; max: number; ticks: number[]; label: string; fmt: (v: number) => string }) {
  const n = Math.max(...series.map((s) => s.values.length));
  const x = (i: number) => X0 + (n === 1 ? 0 : (i / (n - 1)) * (W - X0 - 10));
  const y = (v: number) => 10 + (1 - Math.min(Math.max(v, 0), max) / max) * (H - 34);
  const above = series.flatMap((s) => s.values.map((v, i) => ({ v, i, s }))).filter((p) => Number.isFinite(p.v) && p.v > max);
  const nan = series.some((s) => s.values.some((v) => !Number.isFinite(v)));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="w-full rounded border border-fd-border bg-fd-background">
      {ticks.map((t) => (
        <g key={t}>
          <line x1={X0} x2={W - 10} y1={y(t)} y2={y(t)} stroke="var(--color-fd-border)" />
          <text x={X0 - 4} y={y(t) + 4} fontSize={10} textAnchor="end" fill="var(--color-fd-muted-foreground)">{fmt(t)}</text>
        </g>
      ))}
      {[1, Math.ceil(n / 2), n].map((e, k) => (
        <text key={e} x={x(e - 1)} y={H - 8} fontSize={10} textAnchor={k === 0 ? 'start' : k === 2 ? 'end' : 'middle'} fill="var(--color-fd-muted-foreground)">
          {k === 0 ? `epoch ${e}` : e}
        </text>
      ))}
      {series.map((s) => (
        <polyline
          key={s.name}
          points={s.values.map((v, i) => (Number.isFinite(v) ? `${x(i)},${y(v)}` : null)).filter(Boolean).join(' ')}
          fill="none"
          stroke={s.dashed ? '#7c3aed' : '#2563eb'}
          strokeWidth={2}
          strokeDasharray={s.dashed ? '5 3' : undefined}
        />
      ))}
      {above.length > 0 && (
        <text x={W - 12} y={20} fontSize={10} textAnchor="end" fill="var(--color-fd-muted-foreground)">
          off the top: up to {Math.max(...above.map((p) => p.v)).toLocaleString('en-GB', { maximumFractionDigits: 1 })}
        </text>
      )}
      {nan && (
        <text x={(X0 + W) / 2} y={H / 2} fontSize={14} textAnchor="middle" fill="var(--color-fd-foreground)">
          loss is NaN
        </text>
      )}
    </svg>
  );
}

export function LossDoctor() {
  const id = useId();
  const [k, setK] = useState(0);
  const [guess, setGuess] = useState<Diagnosis | null>(null);
  const [score, setScore] = useState({ right: 0, done: 0 });
  const c = CASES[k];
  const result = guess ? check(c, guess) : null;

  const answer = (d: Diagnosis) => {
    if (guess) return;
    setGuess(d);
    setScore((s) => ({ right: s.right + (d === c.answer ? 1 : 0), done: s.done + 1 }));
  };
  const next = () => {
    setK((k + 1) % CASES.length);
    setGuess(null);
  };

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">
        Each case is a real training run of the same small network on Fashion-MNIST with one problem in it (or none). Read the curves, then pick a diagnosis.
      </p>
      <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2 text-sm">
        <span className="font-medium" data-testid="case">
          Case {k + 1} of {CASES.length}
        </span>
        <span className="text-fd-muted-foreground" data-testid="score">
          {score.done ? `${score.right} of ${score.done} right` : 'No answers yet'}
        </span>
      </div>
      <div className="mt-2 grid gap-4 sm:grid-cols-2">
        <div>
          <Chart
            series={[
              { name: 'train', values: c.curves.train },
              { name: 'val', values: c.curves.val, dashed: true },
            ]}
            max={LMAX}
            ticks={[0, 0.5, 1, 1.5, 2, 2.5]}
            label="Training and validation loss by epoch"
            fmt={(v) => String(v)}
          />
          <p className="m-0 mt-1 text-xs text-fd-muted-foreground">Loss. Solid blue: training (average over the epoch). Dashed violet: validation. Guessing among 10 classes gives 2.30.</p>
        </div>
        <div>
          <Chart series={[{ name: 'acc', values: c.curves.acc.map((a) => a * 100) }]} max={100} ticks={[0, 25, 50, 75, 100]} label="Validation accuracy by epoch" fmt={(v) => `${v}%`} />
          <p className="m-0 mt-1 text-xs text-fd-muted-foreground">Validation accuracy. Guessing gives 10%.</p>
        </div>
      </div>

      <fieldset className="m-0 mt-3 border-0 p-0">
        <legend className="text-xs text-fd-muted-foreground">Your diagnosis</legend>
        <div className="mt-1 grid gap-1 text-sm sm:grid-cols-2">
          {DIAGNOSES.map((d) => {
            const isAnswer = guess && d.id === c.answer;
            const isWrongPick = guess === d.id && d.id !== c.answer;
            return (
              <label key={d.id} className={`flex items-center gap-2 rounded px-1 ${isAnswer ? 'bg-fd-accent font-medium' : ''} ${isWrongPick ? 'line-through' : ''}`}>
                <input type="radio" name={`${id}-d`} checked={guess === d.id} disabled={guess !== null} onChange={() => answer(d.id)} className="accent-fd-primary" />
                {d.label}
              </label>
            );
          })}
        </div>
      </fieldset>

      <div role="status" aria-live="polite" className="mt-3 text-sm">
        {result ? (
          <>
            <p className="m-0">
              <strong>{result.correct ? 'Right.' : `Not quite: it is "${result.answerLabel}".`}</strong> {c.clue}
            </p>
            <p className="m-0 mt-2">
              <span className="font-medium">Fix: </span>
              {c.fix}
            </p>
          </>
        ) : (
          <p className="m-0 text-fd-muted-foreground">Pick the most likely cause.</p>
        )}
      </div>
      <div className="mt-3 flex gap-2 text-sm">
        <button type="button" onClick={next} className="rounded border border-fd-border px-3 py-1 hover:bg-fd-accent">
          {guess ? 'Next case' : 'Skip this case'}
        </button>
      </div>
    </figure>
  );
}
