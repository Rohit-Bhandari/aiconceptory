'use client';

import { useMemo, useState } from 'react';
import { RATES, serve, SIZES, WAITS } from '@/lib/fillthetray';

const LIMIT = 50;
const RATE_LABEL: Record<number, string> = { 20: 'Quiet (20 per second)', 150: 'Normal (150)', 600: 'Rush (600)' };

function Choice({ legend, name, options, value, set, label }: { legend: string; name: string; options: number[]; value: number; set: (n: number) => void; label: (n: number) => string }) {
  return (
    <fieldset className="m-0 border-0 p-0">
      <legend className="font-medium">{legend}</legend>
      <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs">
        {options.map((o) => (
          <label key={o} className="flex items-center gap-1.5">
            <input type="radio" name={name} checked={value === o} onChange={() => set(o)} />
            {label(o)}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function FillTheTray() {
  const [rate, setRate] = useState(600);
  const [size, setSize] = useState(1);
  const [wait, setWait] = useState(0);
  const r = useMemo(() => serve(rate, size, wait), [rate, size, wait]);
  const drowned = r.p99 > 1000;
  const ok = r.p99 <= LIMIT;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <div className="grid gap-3">
        <Choice legend="How many photos arrive?" name="tray-rate" options={RATES} value={rate} set={setRate} label={(n) => RATE_LABEL[n]} />
        <Choice legend="At most this many at once" name="tray-size" options={SIZES} value={size} set={setSize} label={String} />
        <Choice legend="Wait for more, at most" name="tray-wait" options={WAITS} value={wait} set={setWait} label={(n) => `${n} ms`} />
      </div>
      <table className="mt-4 w-full text-xs">
        <tbody>
          <tr className="border-t border-fd-border">
            <td className="py-1.5 pr-2">Half of the answers arrive within</td>
            <td className="py-1.5 text-right font-medium tabular-nums">{drowned ? 'several seconds' : `${Math.round(r.mid)} ms`}</td>
          </tr>
          <tr className="border-t border-fd-border">
            <td className="py-1.5 pr-2">99 of 100 within (goal: {LIMIT} ms)</td>
            <td className={`py-1.5 text-right font-medium tabular-nums ${ok ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
              {drowned ? 'several seconds' : `${Math.round(r.p99)} ms`} {ok ? '✓' : '✗'}
            </td>
          </tr>
          <tr className="border-t border-fd-border">
            <td className="py-1.5 pr-2">The graphics card is busy</td>
            <td className="py-1.5 text-right font-medium tabular-nums">{Math.round(r.busy * 100)}%</td>
          </tr>
        </tbody>
      </table>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        {drowned
          ? 'More arrives than can be calculated. The queue gets longer and longer.'
          : !ok
            ? 'Too slow for 1 in 100.'
            : r.busy > 0.85
              ? 'Quick enough, but the card has hardly any reserve left.'
              : 'Quick enough, and there is still room.'}
      </p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">Invented card: 1 photo takes 5 ms, 8 take 8.5 ms, 32 take 20.5 ms.</p>
    </figure>
  );
}
