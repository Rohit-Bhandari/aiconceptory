'use client';

import { useState } from 'react';
import { fortnight, WISHES } from '@/lib/nightshift';

function Choice({ name, title, options, value, onChange }: { name: string; title: string; options: [string, string]; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <fieldset className="m-0 border-0 p-0">
      <legend className="p-0 font-medium">{title}</legend>
      {options.map((o, i) => (
        <label key={o} className="mt-1.5 flex items-start gap-1.5">
          <input type="radio" name={name} className="mt-1" checked={value === (i === 1)} onChange={() => onChange(i === 1)} />
          <span>{o}</span>
        </label>
      ))}
    </fieldset>
  );
}

export function NightShift() {
  const [safe, setSafe] = useState(false);
  const [wishes, setWishes] = useState(false);
  const [ill, setIll] = useState(false);
  const nights = fortnight(safe, wishes, ill);
  const last = nights[nights.length - 1];
  const gone = WISHES - last.orders;
  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <Choice name="promise" title="What do we promise?" options={['The typical time (half are late)', 'A safe time (1 in 10 is late)']} value={safe} onChange={setSafe} />
        <Choice name="plan" title="What do we plan tomorrow from?" options={["Tonight's orders", 'Everybody who looked, even if they left']} value={wishes} onChange={setWishes} />
      </div>
      <label className="mt-3 flex items-start gap-1.5 border-t border-fd-border pt-3">
        <input type="checkbox" className="mt-1" checked={ill} onChange={(e) => setIll(e.target.checked)} />
        <span>On night 4, three couriers are ill</span>
      </label>
      <p className="m-0 mt-4 text-xs text-fd-muted-foreground">Couriers on each of the 14 nights</p>
      <div className="mt-1 flex h-28 items-end gap-1" role="img" aria-label={`Couriers per night: ${nights.map((n) => n.couriers).join(', ')}`}>
        {nights.map((n, i) => (
          <div key={i} className="flex flex-1 flex-col items-center justify-end">
            <span className="text-[10px] tabular-nums">{n.couriers}</span>
            <div className="w-full rounded-t bg-fd-primary" style={{ height: `${n.couriers * 5.5}px` }} />
          </div>
        ))}
      </div>
      <dl className="m-0 mt-3 grid grid-cols-2 gap-2">
        {[
          ['promise on night 14', `${Math.round(last.promise)} minutes`],
          ['people who leave', `${Math.round(gone)} of ${WISHES}`],
          ['error of the forecast', `${Math.round(100 * last.error)}%`],
          ['euros left, night 14', Math.round(last.euros).toLocaleString('en-GB')],
        ].map(([l, v]) => (
          <div key={l} className="rounded border border-fd-border p-2">
            <dt className="text-xs text-fd-muted-foreground">{l}</dt>
            <dd className="m-0 font-medium tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        <strong>{wishes ? 'The company keeps its size.' : last.couriers <= 7 ? 'The company is disappearing.' : 'The company is shrinking.'}</strong>{' '}
        {wishes ? 'The forecast looks wrong every night, and is right: that many people wanted something.' : 'And the forecast is perfect. It predicts exactly what it has caused.'}
      </p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">Invented numbers: every night, 300 people want something. A courier manages 20 deliveries and costs 90 euros, an order brings 15, a late one costs 8.</p>
    </figure>
  );
}
