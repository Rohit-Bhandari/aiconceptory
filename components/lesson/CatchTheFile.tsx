'use client';

import { useState } from 'react';
import { alarms, FILES, score, type Checks } from '@/lib/catchthefile';

const TICKS: { id: 'schema' | 'empty' | 'unique'; label: string }[] = [
  { id: 'schema', label: 'Are all columns there?' },
  { id: 'empty', label: 'At most 2% empty cells' },
  { id: 'unique', label: 'Each number only once' },
];
const LIMITS: { value: number | null; label: string }[] = [
  { value: null, label: 'Off' },
  { value: 0.05, label: '5%' },
  { value: 0.2, label: '20%' },
  { value: 0.7, label: '70%' },
];

export function CatchTheFile() {
  const [c, setC] = useState<Checks>({ schema: false, empty: false, unique: false, limit: null, calendar: false });
  const { caught, wrong, bad } = score(c);
  const verdict =
    caught === 0 && wrong === 0
      ? 'Everything goes through. The model eats it all.'
      : `${caught} of ${bad} broken files stopped, ${wrong === 0 ? 'no false alarm' : `${wrong} false alarm${wrong > 1 ? 's' : ''}`}.${caught === 5 && wrong === 0 ? ' More is not possible here: nobody can see the scale in the file.' : ''}`;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <fieldset className="m-0 border-0 p-0">
        <legend className="font-medium">Your checks</legend>
        <div className="mt-2 space-y-1 text-xs">
          {TICKS.map((t) => (
            <label key={t.id} className="flex items-center gap-2">
              <input type="checkbox" checked={c[t.id]} onChange={(e) => setC({ ...c, [t.id]: e.target.checked })} />
              {t.label}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="m-0 mt-3 border-0 p-0">
        <legend className="text-xs">Rows and average weight may differ from last week by</legend>
        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs">
          {LIMITS.map((l) => (
            <label key={l.label} className="flex items-center gap-1.5">
              <input type="radio" name="file-limit" checked={c.limit === l.value} onChange={() => setC({ ...c, limit: l.value })} />
              {l.label}
            </label>
          ))}
        </div>
        <label className={`mt-2 flex items-center gap-2 text-xs ${c.limit === null ? 'opacity-50' : ''}`}>
          <input type="checkbox" disabled={c.limit === null} checked={c.calendar} onChange={(e) => setC({ ...c, calendar: e.target.checked })} />
          Before Christmas, compare with last year
        </label>
      </fieldset>
      <table className="mt-4 w-full text-xs">
        <thead>
          <tr className="text-left text-fd-muted-foreground">
            <th className="py-1 pr-2 font-normal">File</th>
            <th className="py-1 pr-2 font-normal">What is really going on</th>
            <th className="py-1 text-right font-normal">Your door</th>
          </tr>
        </thead>
        <tbody>
          {FILES.map((f) => {
            const stopped = alarms(f, c).length > 0;
            const ok = stopped === f.bad;
            return (
              <tr key={f.k} className="border-t border-fd-border">
                <td className="py-1.5 pr-2">{f.name}</td>
                <td className="py-1.5 pr-2 text-fd-muted-foreground">{f.what}</td>
                <td className={`py-1.5 text-right font-medium ${ok ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
                  {stopped ? 'stopped' : 'let in'} {ok ? '✓' : '✗'}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        {verdict}
      </p>
    </figure>
  );
}
