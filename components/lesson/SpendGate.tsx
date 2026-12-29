'use client';

import { useState } from 'react';
import { PROPOSALS, gate, type Rule } from '@/lib/spendgate';

const RULES: [Rule, string][] = [
  ['size', 'Ask a person above 500 euros per payment'],
  ['payee', 'Ask above 1,000 euros per payee and day, or above what is agreed with them'],
  ['once', 'Pay each invoice only once'],
  ['details', 'Ask if the bank details are new or have changed'],
  ['order', 'Ask if the amount isn’t the one ordered'],
];
const SAY = { paid: 'paid', asked: 'asks', stopped: 'stopped' } as const;

export function SpendGate() {
  const [rules, setRules] = useState<Set<Rule>>(new Set(['size']));
  const g = gate(rules);
  const toggle = (r: Rule) => setRules((old) => { const s = new Set(old); if (s.has(r)) s.delete(r); else s.add(r); return s; });
  const verdict = rules.size === 0
    ? ['The agent is quick. So is the money.', 'Nothing here is a trick question for a person who looks closely. But nobody looked.']
    : g.lost > 0
      ? [`${g.lost.toLocaleString('en-GB')} euros went to the wrong place.`, rules.has('size') && !rules.has('details') ? 'Whoever knows the limit sends several small invoices.' : 'Look at which one got through, and what would have given it away.']
      : g.questions <= 4
        ? ['Nothing lost, and the person is only asked four times.', 'The 7,900 euros for the tax office went through alone. They were agreed. Would you want that?']
        : ['Nothing lost, but more questions.', 'Somebody who has to confirm the timber and the tax every time soon stops reading.'];
  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <fieldset className="m-0 border-0 p-0">
        <legend className="font-medium">What does the code check before money moves?</legend>
        {RULES.map(([r, label]) => (
          <label key={r} className="mt-1.5 flex items-start gap-2">
            <input type="checkbox" className="mt-1" checked={rules.has(r)} onChange={() => toggle(r)} />
            <span>{label}</span>
          </label>
        ))}
      </fieldset>
      <ul className="m-0 mt-4 list-none space-y-1 p-0">
        {PROPOSALS.map((p, i) => {
          const wrong = p.bad && g.rows[i] === 'paid';
          return (
            <li key={i} className={`flex items-baseline justify-between gap-3 rounded border px-2 py-1 ${wrong ? 'border-fd-primary' : 'border-fd-border'}`}>
              <span className="min-w-0">{p.what}{wrong ? <span className="block text-xs text-fd-primary">Wrong: {p.bad}</span> : null}</span>
              <span className="shrink-0 text-right tabular-nums">{p.euros.toLocaleString('en-GB')} € <span className="block text-xs text-fd-muted-foreground">{SAY[g.rows[i]]}</span></span>
            </li>
          );
        })}
      </ul>
      <dl className="m-0 mt-3 grid grid-cols-3 gap-2">
        {[['lost', `${g.lost.toLocaleString('en-GB')} €`], ['questions to a person', String(g.questions)], ['paid alone', `${g.alone} of 10`]].map(([l, v]) => (
          <div key={l} className="rounded border border-fd-border p-2"><dt className="text-xs text-fd-muted-foreground">{l}</dt><dd className="m-0 font-medium tabular-nums">{v}</dd></div>
        ))}
      </dl>
      <p data-testid="gate-verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2"><strong>{verdict[0]}</strong> {verdict[1]}</p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">Invented payments. Several to the same payee are one question. It is assumed that a person who is asked finds the mistake, which is only true if they aren’t asked too often.</p>
    </figure>
  );
}
