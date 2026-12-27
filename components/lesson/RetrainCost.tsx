'use client';

import { useState } from 'react';
import { AUTO, compare } from '@/lib/retraincost';

const round = (x: number) => Math.round(x / 100) * 100;
const eur = (x: number) => `${round(x).toLocaleString('en-GB')} euros`;
const DRIFT = [
  { label: 'Hardly', value: 0.05 },
  { label: 'Slowly', value: 0.5 },
  { label: 'Quickly', value: 5 },
  { label: 'Very quickly', value: 50 },
];

export function RetrainCost() {
  const [drift, setDrift] = useState(0.05);
  const [run, setRun] = useState(800);
  const { hand, auto } = compare(run, drift);
  const handWins = hand.total < auto.total;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <fieldset className="m-0 border-0 p-0">
        <legend className="font-medium">How quickly does the model get worse?</legend>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
          {DRIFT.map((d) => (
            <label key={d.label} className="flex items-center gap-2">
              <input type="radio" name="drift" checked={drift === d.value} onChange={() => setDrift(d.value)} />
              {d.label}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="mt-4 block text-xs">
        <span className="flex justify-between">
          <span>Renewing it once by hand costs</span>
          <span className="font-medium tabular-nums">{run.toLocaleString('en-GB')} euros</span>
        </span>
        <input type="range" min={100} max={3000} step={100} value={run} onChange={(e) => setRun(Number(e.target.value))} className="mt-1 w-full" aria-label="Cost of renewing by hand" />
      </label>
      <table className="mt-4 w-full text-xs">
        <thead>
          <tr className="text-left text-fd-muted-foreground">
            <th className="py-1 pr-2 font-normal" />
            <th className="py-1 pr-2 text-right font-normal">Best: every</th>
            <th className="py-1 text-right font-normal">Cost per year</th>
          </tr>
        </thead>
        <tbody>
          {(
            [
              ['By hand', hand, handWins],
              ['With a pipeline', auto, !handWins],
            ] as const
          ).map(([name, row, win]) => (
            <tr key={name} className="border-t border-fd-border">
              <td className="py-1.5 pr-2">{name}</td>
              <td className="py-1.5 pr-2 text-right tabular-nums">{row.days === 1 ? '1 day' : `${row.days} days`}</td>
              <td className={`py-1.5 text-right tabular-nums ${win ? 'font-medium text-green-700 dark:text-green-400' : ''}`}>{eur(row.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        {handWins ? 'Stay with the manual way for now.' : 'The pipeline pays off.'} Difference: {eur(Math.abs(round(hand.total) - round(auto.total)))} a year.
      </p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">
        Invented numbers. Each day of age makes the daily errors more expensive, from 5 cents up to 50 euros. The pipeline costs {AUTO.perYear.toLocaleString('en-GB')} euros a year to build and look after, and {AUTO.perRun} euros per run.
      </p>
    </figure>
  );
}
