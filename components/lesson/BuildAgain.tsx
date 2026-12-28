'use client';

import { useState } from 'react';
import { build, seconds, type Change, type Order } from '@/lib/buildagain';

const CHANGES: { id: Change; label: string }[] = [
  { id: 'code', label: 'One line in the code' },
  { id: 'package', label: 'A new package' },
  { id: 'model', label: 'A freshly trained model' },
  { id: 'note', label: 'A sentence in the README' },
];
const ORDERS: { id: Order; label: string }[] = [
  { id: 'everything', label: 'First copy everything, then install' },
  { id: 'clever', label: 'What rarely changes comes first' },
];

export function BuildAgain() {
  const [change, setChange] = useState<Change>('code');
  const [order, setOrder] = useState<Order>('everything');
  const [ignore, setIgnore] = useState(false);
  const layers = build(order, change, ignore);
  const total = seconds(layers);
  const installs = layers.some((l) => l.again && l.line.startsWith('RUN'));

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <fieldset className="m-0 border-0 p-0">
          <legend className="font-medium">What have you changed?</legend>
          <div className="mt-2 space-y-1 text-xs">
            {CHANGES.map((c) => (
              <label key={c.id} className="flex items-start gap-2">
                <input type="radio" name="change" className="mt-0.5" checked={change === c.id} onChange={() => setChange(c.id)} />
                {c.label}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="m-0 border-0 p-0">
          <legend className="font-medium">How is the Dockerfile written?</legend>
          <div className="mt-2 space-y-1 text-xs">
            {ORDERS.map((o) => (
              <label key={o.id} className="flex items-start gap-2">
                <input type="radio" name="order" className="mt-0.5" checked={order === o.id} onChange={() => setOrder(o.id)} />
                {o.label}
              </label>
            ))}
            <label className="flex items-start gap-2 pt-1">
              <input type="checkbox" className="mt-0.5" checked={ignore} onChange={(e) => setIgnore(e.target.checked)} />
              The README is in .dockerignore
            </label>
          </div>
        </fieldset>
      </div>
      <table className="mt-4 w-full text-xs">
        <thead>
          <tr className="text-left text-fd-muted-foreground">
            <th className="py-1 pr-2 font-normal">Line</th>
            <th className="py-1 text-right font-normal">Seconds</th>
          </tr>
        </thead>
        <tbody>
          {layers.map((l) => (
            <tr key={l.line} className="border-t border-fd-border">
              <td className="py-1 pr-2 font-mono">{l.line}</td>
              <td className={`py-1 text-right tabular-nums ${l.again ? 'text-red-700 dark:text-red-400' : 'text-green-700 dark:text-green-400'}`}>{l.again ? l.seconds : 'remembered'}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        <strong>{total} {total === 1 ? 'second' : 'seconds'}.</strong>{' '}
        {total === 0 && 'Docker does not even notice the change.'}
        {installs && change === 'package' && 'Here, the waiting is justified: there really is something new to install.'}
        {installs && change !== 'package' && 'All the packages are installed again, although not one of them has changed.'}
        {total > 0 && !installs && 'The packages are remembered. Only the small lines at the end are done again.'}
      </p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">Simplified, with invented times: one second for copying, one minute for installing.</p>
    </figure>
  );
}
