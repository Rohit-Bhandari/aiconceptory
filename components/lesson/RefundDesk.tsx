'use client';

import { useState } from 'react';
import { INSTANT, PEOPLE, best, week } from '@/lib/refunddesk';

const eur = (n: number) => `${Math.round(n).toLocaleString('en-GB')} €`;

export function RefundDesk() {
  const [a, setA] = useState(0);
  const [p, setP] = useState(2);
  const [upset, setUpset] = useState(40);
  const [learn, setLearn] = useState(false);
  const instant = INSTANT[a], person = Math.max(PEOPLE[p], PEOPLE.find((x) => x > instant)!);
  const r = week(instant, person, upset, learn), b = best(upset, learn);
  const near = r.total <= b.total * 1.03;
  const verdict = learn && instant >= 25
    ? ['The limit has got around.', `Twice as many now ask for just under ${instant} euros. A fixed limit is an invitation.`]
    : near
      ? ['This is about as cheap as it gets.', learn ? 'With a limit that everybody knows, only a very low one is left. So don’t have a fixed one.' : 'Small claims are paid at once, the middle ones need a second photo, and a person looks at the large ones.']
      : r.gone * upset > r.lost
        ? ['The honest customers pay for this.', `${Math.round(r.gone)} of them a week give up, although they are owed the money.`]
        : ['It works, but there is something cheaper.', 'Look at which of the three amounts is the largest.'];
  const parts: [string, number][] = [['paid to dishonest ones', r.lost], ['people looking', r.staff], ['honest ones who give up', r.gone * upset]];
  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <label className="block font-medium" htmlFor="desk-now">{instant ? `Paid at once up to ${instant} euros` : 'Nothing is paid at once'}</label>
      <input id="desk-now" type="range" min={0} max={INSTANT.length - 1} value={a} onChange={(e) => setA(Number(e.target.value))} className="mt-1.5 w-full" />
      <label className="mt-3 block font-medium" htmlFor="desk-person">{person === 999 ? 'A person never looks' : `A person looks from ${person} euros`}</label>
      <input id="desk-person" type="range" min={0} max={PEOPLE.length - 1} value={p} onChange={(e) => setP(Number(e.target.value))} className="mt-1.5 w-full" />
      <label className="mt-3 block font-medium" htmlFor="desk-upset">An honest customer who gives up costs us {upset} euros</label>
      <input id="desk-upset" type="range" min={0} max={100} step={20} value={upset} onChange={(e) => setUpset(Number(e.target.value))} className="mt-1.5 w-full" />
      <label className="mt-2 flex items-start gap-2"><input type="checkbox" className="mt-1" checked={learn} onChange={(e) => setLearn(e.target.checked)} /><span>Three months later: the limit has got around</span></label>
      <p className="m-0 mt-4 text-lg font-semibold tabular-nums" data-testid="desk-total">{eur(r.total)} a week</p>
      <ul className="m-0 mt-2 list-none space-y-1.5 p-0">
        {parts.map(([l, v]) => (
          <li key={l}>
            <div className="flex justify-between gap-3"><span>{l}</span><span className="tabular-nums">{eur(v)}</span></div>
            <div className="mt-0.5 h-2 rounded bg-fd-muted"><div className="h-2 rounded bg-fd-primary" style={{ width: `${Math.min(100, (v / 7000) * 100)}%` }} /></div>
          </li>
        ))}
      </ul>
      <p data-testid="desk-verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2"><strong>{verdict[0]}</strong> {verdict[1]}</p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">Invented numbers: 1,000 requests a week, 9% of them dishonest. In between, a second photo with the order number is needed: 12% of the honest ones and 75% of the dishonest ones give up. A person costs 6 euros per case and finds 9 out of 10.</p>
    </figure>
  );
}
