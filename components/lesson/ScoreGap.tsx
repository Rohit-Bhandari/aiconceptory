'use client';

import { useState } from 'react';
import { compare, wilson } from '@/lib/score-gap';

const [BLUE, ORANGE] = ['#2563eb', '#ea580c'];
export const TESTS = [
  { name: 'AIME', n: 30, note: 'one year of a maths contest' },
  { name: 'HumanEval', n: 164, note: 'Python functions' },
  { name: 'GPQA Diamond', n: 198, note: 'hard science' },
  { name: 'SWE-bench Verified', n: 500, note: 'real bug fixes' },
  { name: 'GSM8K', n: 1319, note: 'school maths' },
  { name: 'MMLU', n: 14042, note: '57 subjects' },
];
const pct = (x: number) => `${(100 * x).toFixed(1)}%`;
const signed = (x: number) => `${x < 0 ? '−' : '+'}${Math.abs(100 * x).toFixed(1)}`;

export function ScoreGap() {
  const [t, setT] = useState(2);
  const [a, setA] = useState(70);
  const [extra, setExtra] = useState(3);
  const [paired, setPaired] = useState(false);
  const { name, n, note } = TESTS[t];
  const rightA = Math.round((a / 100) * n);
  const rightB = Math.min(n, Math.round(((a + extra) / 100) * n));
  const [pa, pb] = [rightA / n, rightB / n];
  // Same questions: assume 60% of the disagreement that independent answers would show.
  const differ = Math.max(Math.abs(pb - pa), 0.6 * (pa * (1 - pb) + pb * (1 - pa)));
  const r = compare(pa, pb, n, paired ? differ : undefined);
  const real = r.low > 0;
  const rows = [
    { label: 'Model A', p: pa, color: BLUE },
    { label: 'Model B', p: pb, color: ORANGE },
  ];
  const button = 'rounded border border-fd-border px-2 py-0.5 hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0">Two models take a test. Is B really better, or was it lucky?</p>
      <div className="mt-3 flex flex-wrap gap-1" role="group" aria-label="Test">
        {TESTS.map((x, i) => (
          <button key={x.name} type="button" aria-pressed={i === t} onClick={() => setT(i)} className={button}>
            {x.name}
          </button>
        ))}
      </div>
      <p className="m-0 mt-1 text-fd-muted-foreground">
        {n.toLocaleString('en-US')} questions, {note}
      </p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <label className="block">
          Model A scores: <span className="tabular-nums">{a}%</span>
          <input type="range" min={30} max={90} value={a} onChange={(e) => setA(Number(e.target.value))} className="mt-1 block w-full" style={{ accentColor: BLUE }} />
        </label>
        <label className="block">
          Model B scores more: <span className="tabular-nums">+{extra} points</span>
          <input type="range" min={1} max={10} value={extra} onChange={(e) => setExtra(Number(e.target.value))} className="mt-1 block w-full" style={{ accentColor: ORANGE }} />
        </label>
      </div>
      <label className="mt-3 flex items-start gap-2">
        <input type="checkbox" checked={paired} onChange={(e) => setPaired(e.target.checked)} className="mt-1" />
        <span>Compare question by question (you need both models&apos; answers, not only the scores)</span>
      </label>
      <div className="mt-4 space-y-2" aria-hidden="true">
        {rows.map(({ label, p, color }) => {
          const [lo, hi] = wilson(p, n);
          return (
            <div key={label} className="flex items-center gap-2">
              <span className="w-16 shrink-0">{label}</span>
              <div className="relative h-5 flex-1 rounded bg-fd-muted">
                <div className="absolute top-1.5 h-2 rounded" style={{ left: `${100 * lo}%`, width: `${100 * (hi - lo)}%`, background: color, opacity: 0.4 }} />
                <div className="absolute top-0.5 h-4 w-1 -translate-x-1/2 rounded" style={{ left: `${100 * p}%`, background: color }} />
              </div>
            </div>
          );
        })}
        <div className="flex justify-between pl-[4.5rem] text-xs text-fd-muted-foreground">
          <span>0%</span>
          <span>line: score, band: 95% range</span>
          <span>100%</span>
        </div>
      </div>
      <div role="status" data-testid="score-gap" className="mt-3">
        <p className="m-0 text-lg font-semibold">{real ? 'More than luck' : 'Could be luck'}</p>
        <p className="m-0 mt-1 tabular-nums">
          {name}: A gets {rightA.toLocaleString('en-US')} right ({pct(pa)}), B gets {rightB.toLocaleString('en-US')} ({pct(pb)}).
        </p>
        <p className="m-0 mt-1 tabular-nums">
          The true gap is probably between {signed(r.low)} and {signed(r.high)} points.
        </p>
        <p className="m-0 mt-1 tabular-nums">
          Two equally good models would differ this much {r.luck < 0.001 ? 'in fewer than 1 of 1,000 tests' : `in about ${r.luck < 0.01 ? (100 * r.luck).toFixed(1) : Math.round(100 * r.luck)} of 100 tests`}.
        </p>
        {r.needed !== Infinity && (
          <p className="m-0 mt-1 tabular-nums">A gap of this size starts to count at about {Number(r.needed.toPrecision(2)).toLocaleString('en-US')} questions.</p>
        )}
      </div>
      <p className="m-0 mt-3 text-xs text-fd-muted-foreground">
        This covers only the luck of which questions were asked. Prompt format, leaked questions and wrong answer keys can shift a score more. For the question-by-question view, the widget assumes that the models disagree 40% less often than two unrelated models would.
      </p>
    </figure>
  );
}
