'use client';

import { useId, useState } from 'react';
import { JOBS, NAMES, designs, winner } from '@/lib/designs';

const button = 'rounded border border-fd-border px-2 py-0.5 text-xs hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';
const money = (v: number) => `${Math.round(v).toLocaleString('en-US')} dollars`;
const WHY = [
  ['There is little to discover, or a failure costs little.', 'Freedom would only cost money here.'],
  ['Most cases have no known way.', 'The workflow gets stuck too often.'],
  ['The workflow takes the usual cases cheaply.', 'The agent only gets what has no known way.'],
];

export function ThreeDesigns() {
  const id = useId();
  const [job, setJob] = useState(1);
  const [usual, setUsual] = useState(100);
  const { failure } = JOBS[job];
  const rows = designs(usual / 100, failure);
  const best = winner(usual / 100, failure);
  const max = Math.max(...rows.map((r) => r.cost));

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0 font-medium">1,000 tasks. Which design is the cheapest?</p>
      <div className="mt-2 flex flex-wrap gap-1" role="group" aria-label="Task">
        {JOBS.map((j, i) => (
          <button key={j.name} type="button" className={button} aria-pressed={i === job} onClick={() => setJob(i)}>
            {j.name}: a failure costs {j.failure} dollars
          </button>
        ))}
      </div>
      <label htmlFor={`${id}-usual`} className="mt-4 flex justify-between gap-2">
        <span>Usual cases, with a known way</span>
        <strong>{usual}%</strong>
      </label>
      <input id={`${id}-usual`} type="range" min={0} max={100} step={10} value={usual} onChange={(e) => setUsual(Number(e.target.value))} className="mt-1 w-full" />
      <div className="mt-3 space-y-3">
        {rows.map((r, i) => (
          <div key={NAMES[i]}>
            <div className="flex flex-wrap justify-between gap-x-2">
              <span className={i === best ? 'font-semibold' : ''}>{NAMES[i]}</span>
              <span className="tabular-nums">
                {money(r.cost)}, {Math.round(100 * r.solved)}% solved
              </span>
            </div>
            <div className="mt-1 h-2.5 rounded bg-fd-muted" aria-hidden>
              <div className={`h-full rounded ${i === best ? 'bg-fd-foreground' : 'bg-fd-foreground/30'}`} style={{ width: `${Math.max(1, (100 * r.cost) / max)}%` }} />
            </div>
          </div>
        ))}
      </div>
      <div role="status" data-testid="three-designs" className="mt-4 rounded bg-fd-muted p-3">
        <p className="m-0">
          Cheapest: <strong>{NAMES[best]}</strong>, {money(rows[best].cost)}.
        </p>
        <p className="m-0 mt-1">{WHY[best].join(' ')}</p>
      </div>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">Invented numbers from the table above. The bars show the total cost, including repairs by people.</p>
    </figure>
  );
}
