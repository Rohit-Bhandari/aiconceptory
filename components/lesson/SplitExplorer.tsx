'use client';

import { useId, useState } from 'react';
import { foldLeaks, makeFolds, SPLIT_CUSTOMERS, type Scheme } from '@/lib/splits';

const SCHEMES: { value: Scheme; label: string }[] = [
  { value: 'kfold', label: 'K-fold' },
  { value: 'time', label: 'Time series split' },
  { value: 'group', label: 'Group K-fold' },
];

const NOTES: Record<Scheme, string> = {
  kfold:
    'Plain K-fold ignores time and customers. In most folds the model trains on weeks that come after the ones it is tested on, and the same customers sit on both sides. Fine for independent rows; optimistic here.',
  time: 'Each fold trains only on the past and tests on the block right after it, the way the model will be used. Nothing from the future leaks in. Customers do appear on both sides, which is fine when you will be predicting for the same customers later.',
  group:
    'Every customer’s rows stay together, so the model is always tested on customers it has never seen. Use this when production will meet new customers, patients or devices. It still mixes up time.',
};

const btn = (active: boolean) =>
  `rounded-md border px-3 py-1.5 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring ${
    active ? 'border-fd-primary bg-fd-primary text-fd-primary-foreground' : 'border-fd-foreground/25 hover:bg-fd-accent'
  }`;

export function SplitExplorer() {
  const id = useId();
  const [scheme, setScheme] = useState<Scheme>('kfold');
  const [k, setK] = useState(4);
  const folds = makeFolds(scheme, k);
  const leaks = folds.map((f) => foldLeaks(f));
  const n = SPLIT_CUSTOMERS.length;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">
        24 weeks of data in time order, from six customers (the letters). Each row below is one fold: which weeks the
        model <span className="font-semibold text-fd-primary">trains</span> on and which it is{' '}
        <span className="font-semibold text-done">tested</span> on. Switch the scheme and the number of folds.
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-2" role="radiogroup" aria-label="Splitting scheme">
        {SCHEMES.map((s) => (
          <button key={s.value} type="button" role="radio" aria-checked={scheme === s.value} className={btn(scheme === s.value)} onClick={() => setScheme(s.value)}>
            {s.label}
          </button>
        ))}
        <label htmlFor={`${id}-k`} className="ml-auto flex items-center gap-2 text-sm">
          Folds
          <input id={`${id}-k`} type="range" min={2} max={5} value={k} onChange={(e) => setK(Number(e.currentTarget.value))} className="w-24 accent-fd-primary" />
          <span className="w-3 font-mono tabular-nums">{k}</span>
        </label>
      </div>

      <div className="mt-4 overflow-x-auto overflow-y-hidden pb-1">
        <div className="grid min-w-[19rem] gap-x-[2px] gap-y-1" style={{ gridTemplateColumns: `3.2rem repeat(${n}, minmax(0, 1fr))` }}>
          <span className="text-[10px] text-fd-muted-foreground">week</span>
          {SPLIT_CUSTOMERS.map((_, i) => (
            <span key={i} className="text-center font-mono text-[9px] text-fd-muted-foreground">
              {i % 4 === 0 ? i + 1 : ''}
            </span>
          ))}
          {folds.map((f, fi) => {
            const test = new Set(f.test);
            const train = new Set(f.train);
            return [
              <span key={`l${fi}`} className="self-center text-xs">
                Fold {fi + 1}
              </span>,
              ...SPLIT_CUSTOMERS.map((c, i) => {
                const role = test.has(i) ? 'test' : train.has(i) ? 'train' : 'unused';
                return (
                  <span
                    key={`${fi}-${i}`}
                    title={`Week ${i + 1}, customer ${c}: ${role}`}
                    className={`flex h-6 items-center justify-center rounded-sm font-mono text-[10px] ${
                      role === 'test' ? 'bg-done text-white' : role === 'train' ? 'bg-fd-primary text-fd-primary-foreground' : 'border border-fd-border text-fd-muted-foreground'
                    }`}
                  >
                    {c}
                  </span>
                );
              }),
            ];
          })}
        </div>
      </div>

      <table className="mt-3 w-full text-left text-xs tabular-nums">
        <caption className="sr-only">What each fold lets leak</caption>
        <thead>
          <tr className="text-fd-muted-foreground">
            <th className="py-1 font-normal">Fold</th>
            <th className="py-1 font-normal">Test weeks the model saw the future of</th>
            <th className="py-1 font-normal">Customers on both sides</th>
          </tr>
        </thead>
        <tbody data-testid="leaks">
          {leaks.map((l, i) => (
            <tr key={i} className="border-t border-fd-border">
              <td className="py-1">{i + 1}</td>
              <td className="py-1 font-mono">{l.future}</td>
              <td className="py-1 font-mono">{l.shared}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <figcaption role="status" aria-live="polite" className="mt-3 text-sm">
        {NOTES[scheme]}
      </figcaption>
    </figure>
  );
}
