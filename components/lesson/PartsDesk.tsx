'use client';

import { useState } from 'react';
import { PARTS, results, SEARCHES, type Switches } from '@/lib/partsdesk';

export function PartsDesk() {
  const [s, setS] = useState<Switches>({ number: false, typos: false, meaning: false, fit: false, boost: 1 });
  const r = results(s);
  const swapped = r.rows[0].found[0] === 1;
  const box = (key: 'number' | 'typos' | 'meaning' | 'fit', label: string) => (
    <label className="flex items-start gap-1.5">
      <input type="checkbox" className="mt-1" checked={s[key]} onChange={(e) => setS({ ...s, [key]: e.target.checked })} />
      <span>{label}</span>
    </label>
  );
  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <div className="grid gap-1.5 sm:grid-cols-2">
        {box('typos', 'Correct typing errors')}
        {box('number', 'Look up part numbers first')}
        {box('meaning', 'Know words with the same meaning')}
        {box('fit', 'Only parts that fit the appliance')}
      </div>
      <label className="mt-3 block">
        <span className="font-medium">Popular parts further up: {s.boost}</span>
        <input type="range" min={0} max={3} value={s.boost} onChange={(e) => setS({ ...s, boost: +e.target.value })} aria-label="Popular parts further up" className="mt-1 block w-full" />
      </label>
      <ul className="m-0 mt-4 list-none space-y-1.5 p-0">
        {r.rows.map((q) => {
          const top = q.found[0];
          return (
            <li key={q.text} className="rounded border border-fd-border px-2 py-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-mono text-xs">{q.text}</span>
                <span className="shrink-0 text-xs text-fd-muted-foreground">{q.share} of 100</span>
              </div>
              <div className={q.place === 1 ? '' : 'font-medium text-fd-primary'}>
                {q.place === 1 ? '✓ ' : '✗ '}
                {top === undefined ? 'Nothing found' : `${PARTS[top].name}, no. ${PARTS[top].no}`}
              </div>
            </li>
          );
        })}
      </ul>
      <dl className="m-0 mt-3 grid grid-cols-3 gap-2">
        {[['right part first', r.first], ['wrong part first', r.wrong], ['empty page', r.empty]].map(([l, v]) => (
          <div key={l} className="rounded border border-fd-border p-2">
            <dt className="text-xs text-fd-muted-foreground">{l}</dt>
            <dd className="m-0 font-medium tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        <strong>{swapped ? 'You have just sold the wrong filter.' : r.first === 100 ? 'All five find their part.' : r.first >= 80 ? 'Nearly.' : 'Too many people leave without their part.'}</strong>{' '}
        {swapped
          ? 'The customer typed the right number. It was "corrected" to a more popular one.'
          : r.first === 100
            ? 'Without any learned model.'
            : 'Look at the lines with a cross: what does each of them need?'}
      </p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">Eight invented parts. {SEARCHES.length} kinds of searches, out of 100.</p>
    </figure>
  );
}
