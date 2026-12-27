'use client';

import { useState } from 'react';
import { run, TRUTH, type Mode } from '@/lib/runitagain';

const MODES: { id: Mode; label: string }[] = [
  { id: 'append', label: 'Add new rows at the end' },
  { id: 'replace', label: 'Replace the whole day' },
  { id: 'merge', label: 'Merge by order number' },
];

export function RunItAgain() {
  const [mode, setMode] = useState<Mode>('append');
  const [back, setBack] = useState(false);
  const [unique, setUnique] = useState(false);
  const sum = run({ mode, back, unique });
  const wrong = [1, 2, 3].filter((d) => sum[d] !== TRUTH[d]).length;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <fieldset className="m-0 border-0 p-0">
        <legend className="font-medium">How does the job write its result?</legend>
        <div className="mt-2 space-y-1 text-xs">
          {MODES.map((m) => (
            <label key={m.id} className="flex items-center gap-2">
              <input type="radio" name="write-mode" checked={mode === m.id} onChange={() => setMode(m.id)} />
              {m.label}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mt-3 space-y-1 text-xs">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={back} onChange={(e) => setBack(e.target.checked)} />
          Look at the day before again
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={unique} onChange={(e) => setUnique(e.target.checked)} />
          Keep each order number only once
        </label>
      </div>
      <table className="mt-4 w-full text-xs">
        <thead>
          <tr className="text-left text-fd-muted-foreground">
            <th className="py-1 pr-2 font-normal">Boxes of tulips</th>
            <th className="py-1 pr-2 text-right font-normal">Really ordered</th>
            <th className="py-1 text-right font-normal">In the table</th>
          </tr>
        </thead>
        <tbody>
          {['Monday', 'Tuesday', 'Wednesday'].map((name, i) => {
            const ok = sum[i + 1] === TRUTH[i + 1];
            return (
              <tr key={name} className="border-t border-fd-border">
                <td className="py-1.5 pr-2">{name}</td>
                <td className="py-1.5 pr-2 text-right tabular-nums">{TRUTH[i + 1]}</td>
                <td className={`py-1.5 text-right font-medium tabular-nums ${ok ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
                  {sum[i + 1]} {ok ? '✓' : '✗'}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        {wrong === 0 ? 'All three days are right, although the night went badly.' : `${wrong} of 3 days ${wrong === 1 ? 'is' : 'are'} wrong. No error message anywhere.`}
      </p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">One order from Monday arrives a day late. One order on Tuesday is sent twice. And the job on Tuesday night reports an error after writing, and is started again.</p>
    </figure>
  );
}
