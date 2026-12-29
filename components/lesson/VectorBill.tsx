'use client';

import { useState } from 'react';
import { bill, type Count, type Originals, type Size } from '@/lib/vectorbill';

const n = (x: number) => (x >= 1000 ? Math.round(+x.toPrecision(3)).toLocaleString('en-GB') : x >= 10 ? String(Math.round(x)) : String(+x.toPrecision(2)));

export function VectorBill() {
  const [count, setCount] = useState<Count>(4e8);
  const [size, setSize] = useState<Size>('full');
  const [originals, setOriginals] = useState<Originals>('ssd');
  const r = bill(count, size, originals);
  const good = r.found >= 95 && r.ms <= 20;
  const cheapest = Math.min(...(['full', 'byte', 'pq'] as Size[]).flatMap((s) => (['ssd', 'object', 'gone'] as Originals[]).map((o) => bill(count, s, o))).filter((x) => x.found >= 95 && x.ms <= 20).map((x) => x.dollars));
  const radio = <T extends string | number>(name: string, title: string, options: { v: T; l: string }[], value: T, on: (v: T) => void, off = false) => (
    <fieldset disabled={off} className={`m-0 mt-3 border-0 p-0 first:mt-0 ${off ? 'opacity-40' : ''}`}>
      <legend className="font-medium">{title}</legend>
      <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs">
        {options.map((o) => (
          <label key={o.l} className="flex items-start gap-1.5">
            <input type="radio" name={name} className="mt-0.5" checked={value === o.v} onChange={() => on(o.v)} />
            {o.l}
          </label>
        ))}
      </div>
    </fieldset>
  );
  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      {radio('count', 'Photos', [{ v: 1e6 as Count, l: '1 million' }, { v: 4e7 as Count, l: '40 million' }, { v: 4e8 as Count, l: '400 million' }, { v: 4e9 as Count, l: '4 billion' }], count, setCount)}
      {radio('size', 'In memory, each vector is', [{ v: 'full' as Size, l: 'complete (3,072 bytes)' }, { v: 'byte' as Size, l: 'one byte per number (768)' }, { v: 'pq' as Size, l: 'squeezed (96)' }], size, setSize)}
      {radio('originals', 'The complete ones are', [{ v: 'ssd' as Originals, l: 'on a fast disk' }, { v: 'object' as Originals, l: 'in cheap storage far away' }, { v: 'gone' as Originals, l: 'thrown away' }], originals, setOriginals, size === 'full')}
      <dl className="m-0 mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          ['memory', r.memory >= 1000 ? `${n(r.memory / 1000)} TB` : `${n(r.memory)} GB`],
          ['dollars a month', n(r.dollars)],
          ['right neighbours', `${r.found} of 100`],
          ['time', `${r.ms} ms`],
        ].map(([k, v]) => (
          <div key={k} className="rounded border border-fd-border p-2">
            <dt className="text-xs text-fd-muted-foreground">{k}</dt>
            <dd className="m-0 font-medium tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        <strong>{r.found < 95 ? 'Too many mistakes.' : r.ms > 20 ? 'Too slow.' : 'Good and quick enough.'}</strong>{' '}
        {!good ? 'We need at least 95 of 100, in at most 20 ms.' : r.dollars > cheapest * 1.01 ? `It can be done for ${n(cheapest)} dollars.` : r.dollars < 100 ? 'And it costs next to nothing.' : 'It does not get any cheaper.'}
      </p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">
        Rough prices per GB and month: memory 5 dollars, fast disk 0.10, cheap storage 0.025. Memory and disk are kept twice. The quality numbers are invented, but typical. If the complete vectors are still there, the best 200 are sorted again with them.
      </p>
    </figure>
  );
}
