'use client';

import { useMemo, useState } from 'react';
import { CASES, look } from '@/lib/whichalarm';

export function WhichAlarm() {
  const [id, setId] = useState('nothing');
  const chosen = CASES.find((c) => c.id === id) ?? CASES[0];
  const now = useMemo(() => look(chosen), [chosen]);
  const usual = useMemo(() => look(CASES[0]), []);
  const inputs = now.psi > 0.25;
  const answers = Math.abs(now.says - usual.says) > 0.1;
  const change = Math.round(now.right * 100) - Math.round(usual.right * 100);
  const rings = inputs || answers;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <fieldset className="m-0 border-0 p-0">
        <legend className="font-medium">What has changed since the training?</legend>
        <div className="mt-2 space-y-1 text-xs">
          {CASES.map((c) => (
            <label key={c.id} className="flex items-center gap-2">
              <input type="radio" name="drift" checked={id === c.id} onChange={() => setId(c.id)} />
              {c.label}
            </label>
          ))}
        </div>
      </fieldset>
      <table className="mt-4 w-full text-xs">
        <tbody>
          <tr className="border-t border-fd-border">
            <td className="py-1.5 pr-2">Today: do the inputs look different?</td>
            <td className="py-1.5 text-right font-medium">{inputs ? `Alarm (PSI ${now.psi.toFixed(1)})` : 'Quiet'}</td>
          </tr>
          <tr className="border-t border-fd-border">
            <td className="py-1.5 pr-2">Today: how often does it say &quot;worth it&quot;?</td>
            <td className="py-1.5 text-right font-medium">
              {answers ? 'Alarm' : 'Quiet'} ({Math.round(now.says * 100)}%)
            </td>
          </tr>
          <tr className="border-t border-fd-border">
            <td className="py-1.5 pr-2">In six weeks: how many were right?</td>
            <td className={`py-1.5 text-right font-medium tabular-nums ${change > 0 ? 'text-green-700 dark:text-green-400' : change < 0 ? 'text-red-700 dark:text-red-400' : ''}`}>
              {Math.round(now.right * 100)}% {change !== 0 && `(${change > 0 ? '+' : '−'}${Math.abs(change)})`}
            </td>
          </tr>
        </tbody>
      </table>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        {!rings && change === 0 && 'Everything as usual.'}
        {rings && change > 0 && 'A loud alarm, although the model has got better: old machines are easy cases.'}
        {rings && change < 0 && 'The alarm is right. But it does not tell you what to do.'}
        {!rings && change < 0 && 'No alarm today, and the model is still much worse. Only the truth shows this.'}
      </p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">The model says &quot;worth repairing&quot; if the machine is younger than 8 years.</p>
    </figure>
  );
}
