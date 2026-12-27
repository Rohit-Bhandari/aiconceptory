'use client';

import { useState } from 'react';
import { fairs } from '@/lib/threefairs';

const pct = (x: number) => `${Math.round(100 * x)}%`;

export function ThreeFairs() {
  const [town, setTown] = useState(56);
  const [villages, setVillages] = useState(56);
  const rows = fairs(town, villages);
  const n = rows.filter((r) => r.ok).length;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0 font-medium">From how many points is somebody invited?</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {(
          [
            ['Town', '60% are suited', town, setTown],
            ['Villages', '30% are suited', villages, setVillages],
          ] as const
        ).map(([name, note, value, set]) => (
          <label key={name} className="block text-xs">
            <span className="flex justify-between">
              <span>
                {name} <span className="text-fd-muted-foreground">({note})</span>
              </span>
              <span className="font-medium tabular-nums">{value}</span>
            </span>
            <input type="range" min={40} max={72} value={value} onChange={(e) => set(Number(e.target.value))} className="mt-1 w-full" aria-label={`Limit for ${name}`} />
          </label>
        ))}
      </div>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="text-left text-fd-muted-foreground">
              <th className="py-1 pr-2 font-normal">Share</th>
              <th className="py-1 pr-2 text-right font-normal">Town</th>
              <th className="py-1 pr-2 text-right font-normal">Villages</th>
              <th className="py-1 text-right font-normal">Similar?</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-fd-border">
                <td className="py-1.5 pr-2">{r.label}</td>
                <td className="py-1.5 pr-2 text-right tabular-nums">{pct(r.a)}</td>
                <td className="py-1.5 pr-2 text-right tabular-nums">{pct(r.b)}</td>
                <td className={`py-1.5 text-right font-medium ${r.ok ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>{r.ok ? 'yes ✓' : 'no ✗'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        {n} of 3 are similar.
        {n === 2 && ' This is as good as it gets here.'}
      </p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">Similar means: the smaller number is at least four fifths of the larger one. The points are equally reliable for both groups. Invented numbers.</p>
    </figure>
  );
}
