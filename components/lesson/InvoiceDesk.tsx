'use client';

import { useState } from 'react';
import { morning, type Check } from '@/lib/invoicedesk';

const CHECKS: [Check, string, string][] = [
  ['sum', 'Net plus tax must give the total', 'sum'],
  ['checksum', 'The check digits of the account number must fit', 'check digits'],
  ['known', 'The account must be the one we paid last time', 'new account'],
  ['seen', 'Supplier, number and amount must not have been here before', 'seen before'],
];

export function InvoiceDesk() {
  const [on, setOn] = useState<Record<Check, boolean>>({ sum: false, checksum: false, known: false, seen: false });
  const [t, setT] = useState(90);
  const r = morning(on, t);
  const any = Object.values(on).some(Boolean);
  const verdict = r.person === 8
    ? ['Everything goes to a person.', 'Nothing gets through, and nobody has saved any work.']
    : r.gone >= 18600
      ? !any && r.person > 1
        ? ['The most expensive one got through.', 'The thief printed a clean invoice. The model is more certain of it than of all the others.']
        : ['18,600 euros are gone.', any ? 'The invoice was read perfectly. Which check does not look at the reading?' : 'The model asked about bad handwriting. That one was right.']
      : r.slips === 0
        ? ['Nothing gets through.', 'Look at how many correct ones a person has to open for it.']
        : r.slips === 1
          ? ['Only the American date gets through.', 'Every rule is happy. One finds such things by checking a few finished ones by hand.']
          : ['The big one is stopped.', `${r.slips} wrong ones still get through.`];
  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <fieldset className="m-0 border-0 p-0">
        <legend className="font-medium">What is checked before an invoice is paid?</legend>
        {CHECKS.map(([c, label]) => (
          <label key={c} className="mt-1.5 flex items-start gap-1.5">
            <input type="checkbox" className="mt-1" checked={on[c]} onChange={(e) => setOn({ ...on, [c]: e.target.checked })} />
            <span>{label}</span>
          </label>
        ))}
      </fieldset>
      <label className="mt-3 block font-medium" htmlFor="desk-t">{t === 50 ? 'The model never asks' : t === 100 ? 'A person sees everything' : `A person looks if the model is less than ${t}% sure`}</label>
      <input id="desk-t" type="range" min={50} max={100} value={t} onChange={(e) => setT(Number(e.target.value))} className="mt-1.5 w-full" />
      <ul className="m-0 mt-3 list-none space-y-1.5 p-0">
        {r.rows.map((v) => {
          const bad = v.wrong && !v.person;
          return (
            <li key={v.id} className={`rounded border p-2 ${bad ? 'border-red-600/60 bg-red-600/5' : 'border-fd-border'}`}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                <span><strong>{v.from}</strong> <span className="tabular-nums">€{v.total}</span></span>
                <span className="text-xs text-fd-muted-foreground">model {v.sure}% sure</span>
              </div>
              <div className="text-xs text-fd-muted-foreground">{v.story}</div>
              <div className="text-xs font-medium">
                {v.person ? `To a person: ${[...v.why.map((w) => CHECKS.find((c) => c[0] === w)![2]), ...(v.unsure ? ['model unsure'] : [])].join(', ')}${v.wrong ? '' : ' (was fine)'}` : bad ? 'Paid, and wrong' : 'Paid'}
              </div>
            </li>
          );
        })}
      </ul>
      <dl className="m-0 mt-3 grid grid-cols-3 gap-2">
        {[['to a person', `${r.person} of 8`], ['of these, fine', String(r.needless)], ['money gone', `€${r.gone.toLocaleString('en-GB')}`]].map(([l, v]) => (
          <div key={l} className="rounded border border-fd-border p-2">
            <dt className="text-xs text-fd-muted-foreground">{l}</dt>
            <dd className="m-0 font-medium tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2"><strong>{verdict[0]}</strong> {verdict[1]}</p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">Invented invoices. In a real pile, wrong ones are much rarer.</p>
    </figure>
  );
}
