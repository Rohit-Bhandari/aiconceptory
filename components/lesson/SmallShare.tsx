'use client';

import { useState } from 'react';
import { FAULTS, harmed, hours, SHARES } from '@/lib/smallshare';

function duration(h: number): string {
  if (h < 1 / 60) return 'under 1 minute';
  if (h < 1) return `${Math.round(h * 60)} minutes`;
  if (h < 48) return `${h < 10 ? h.toFixed(1) : Math.round(h)} hours`;
  return `${(h / 24).toFixed(1)} days`;
}

export function SmallShare() {
  const [id, setId] = useState('broken');
  const fault = FAULTS.find((f) => f.id === id) ?? FAULTS[0];
  const least = harmed(fault.p, SHARES[0]);
  const most = harmed(fault.p, SHARES[SHARES.length - 1]);

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <fieldset className="m-0 border-0 p-0">
        <legend className="font-medium">What is wrong with the new model?</legend>
        <div className="mt-2 space-y-1 text-xs">
          {FAULTS.map((f) => (
            <label key={f.id} className="flex items-center gap-2">
              <input type="radio" name="fault" checked={id === f.id} onChange={() => setId(f.id)} />
              {f.label}
            </label>
          ))}
        </div>
      </fieldset>
      <table className="mt-4 w-full text-xs">
        <thead>
          <tr className="text-left text-fd-muted-foreground">
            <th className="py-1 pr-2 font-normal">Get the new one</th>
            <th className="py-1 pr-2 text-right font-normal">Noticed after</th>
            <th className="py-1 text-right font-normal">Extra wrong answers</th>
          </tr>
        </thead>
        <tbody>
          {SHARES.map((s) => (
            <tr key={s} className="border-t border-fd-border">
              <td className="py-1.5 pr-2">{s * 100}%</td>
              <td className="py-1.5 pr-2 text-right tabular-nums">{duration(hours(fault.p, s))}</td>
              <td className="py-1.5 text-right font-medium tabular-nums">{Math.round(harmed(fault.p, s))}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        With 50% instead of 1%, there are {Math.round(most / least)} times as many extra wrong answers, but you know it{' '}
        {Math.round(hours(fault.p, SHARES[0]) / hours(fault.p, SHARES[SHARES.length - 1]))} times sooner.
      </p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">
        10,000 requests per hour. &quot;Noticed&quot; means: found in 80% of the cases, and not explained by chance. After the alarm, it takes 10 minutes until everybody is back on the old one.
      </p>
    </figure>
  );
}
