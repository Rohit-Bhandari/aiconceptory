'use client';

import { useState } from 'react';
import { run, total, type How } from '@/lib/ownsuccess';

const HOWS: { id: How; label: string }[] = [
  { id: 'never', label: 'Never train again' },
  { id: 'naive', label: 'Train every year with what happened' },
  { id: 'control', label: 'The same, but leave 50 risky pipes without an inspection and only learn from pipes without one' },
];

export function OwnSuccess() {
  const [how, setHow] = useState<How>('naive');
  const years = run(how);

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <fieldset className="m-0 border-0 p-0">
        <legend className="font-medium">How does the model stay up to date?</legend>
        <div className="mt-2 space-y-1 text-xs">
          {HOWS.map((h) => (
            <label key={h.id} className="flex items-start gap-2">
              <input type="radio" name="keep-fresh" className="mt-0.5" checked={how === h.id} onChange={() => setHow(h.id)} />
              {h.label}
            </label>
          ))}
        </div>
      </fieldset>
      <table className="mt-4 w-full text-xs">
        <thead>
          <tr className="text-left text-fd-muted-foreground">
            <th className="py-1 pr-2 font-normal">Year</th>
            <th className="py-1 pr-2 font-normal">The model has inspected</th>
            <th className="py-1 text-right font-normal">Bursts</th>
          </tr>
        </thead>
        <tbody>
          {years.map((y) => (
            <tr key={y.year} className="border-t border-fd-border">
              <td className="py-1 pr-2 tabular-nums">
                {y.year}
                {y.year === 4 && ' *'}
              </td>
              <td className="py-1 pr-2">{y.inspected.length ? y.inspected.join(' and ') : 'nothing'}</td>
              <td className={`py-1 text-right font-medium tabular-nums ${y.bursts > 100 ? 'text-red-700 dark:text-red-400' : 'text-green-700 dark:text-green-400'}`}>{Math.round(y.bursts)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        {Math.round(total(how)).toLocaleString('en-GB')} bursts in eight years.{' '}
        {how === 'never' && 'It does not notice that the plastic pipes have got worse.'}
        {how === 'naive' && 'Whatever has been inspected does not burst. So the model thinks it is safe, and leaves it out the next year.'}
        {how === 'control' && 'The 50 pipes cost a few bursts each year. In return, the model still sees what would happen without it.'}
      </p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">
        1,000 old iron and 1,000 plastic pipes. * From year 4, a bad batch of plastic shows itself. An inspected pipe bursts ten times less often.
      </p>
    </figure>
  );
}
