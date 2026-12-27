'use client';

import { useState } from 'react';
import { TALKS, WAYS, play, total, waits, type Call, type Way } from '@/lib/whotalks';

const button = 'rounded border border-fd-border px-2 py-0.5 text-xs hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';

function rows(calls: Call[]) {
  const out: Call[][] = [];
  for (const c of calls) (out[c.row] ??= []).push(c);
  return out;
}

export function WhoTalks() {
  const [talkId, setTalk] = useState('single');
  const [way, setWay] = useState<Way>('supervisor');
  const talk = TALKS.find((t) => t.id === talkId)!;
  const turns = play(way, talk.turns);

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0 font-medium">The same customer, four arrangements</p>
      <div className="mt-3 flex flex-wrap items-center gap-1" role="group" aria-label="Conversation">
        {TALKS.map((t) => (
          <button key={t.id} type="button" className={button} aria-pressed={t.id === talkId} onClick={() => setTalk(t.id)}>
            {t.name}
          </button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1" role="group" aria-label="Arrangement">
        {WAYS.map((w) => (
          <button key={w.id} type="button" className={button} aria-pressed={w.id === way} onClick={() => setWay(w.id)}>
            {w.name}
          </button>
        ))}
      </div>
      {turns.map((turn, i) => (
        <div key={i} className="mt-4">
          <p className="m-0">
            Customer: <strong>“{talk.says[i]}”</strong>
          </p>
          <ol className="m-0 mt-2 list-none space-y-1 p-0" aria-label={`Calls for message ${i + 1}`}>
            {rows(turn.calls).map((row, r) => (
              <li key={r} className="m-0 grid gap-1 sm:auto-cols-fr sm:grid-flow-col">
                {row.length > 1 && <span className="self-center text-xs text-fd-muted-foreground">At the same time:</span>}
                {row.map((c) => (
                  <span key={c.who} className="rounded border border-fd-border px-2 py-1" style={c.toCustomer ? { borderLeft: '4px solid #15803d' } : undefined}>
                    <strong>{c.who}</strong> {c.what}
                    {c.toCustomer ? ' the customer' : ''}
                  </span>
                ))}
              </li>
            ))}
          </ol>
        </div>
      ))}
      <table className="mt-4 w-full border-collapse text-xs tabular-nums">
        <thead>
          <tr className="text-left text-fd-muted-foreground">
            <th className="py-1 font-normal">This conversation</th>
            <th className="py-1 text-right font-normal">Calls</th>
            <th className="py-1 text-right font-normal">In a row</th>
          </tr>
        </thead>
        <tbody>
          {WAYS.map((w) => {
            const t = play(w.id, talk.turns);
            return (
              <tr key={w.id} data-testid={`row-${w.id}`} className={`border-t border-fd-border ${w.id === way ? 'font-semibold' : ''}`}>
                <td className="py-1">{w.name}</td>
                <td className="py-1 text-right">{total(t)}</td>
                <td className="py-1 text-right">{waits(t)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="m-0 mt-3 text-xs text-fd-muted-foreground">Calls: how often a model is asked. In a row: how many of them the customer waits for, one after the other. Green: speaks to the customer.</p>
    </figure>
  );
}
