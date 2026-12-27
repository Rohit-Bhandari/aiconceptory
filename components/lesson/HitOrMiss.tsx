'use client';

import { useState } from 'react';
import { ATTEMPTS, count, RULES, type RuleId } from '@/lib/hitormiss';

export function HitOrMiss() {
  const [rule, setRule] = useState<RuleId>('refused');
  const { a, b } = count(rule);
  const winner = a === b ? 'Both look the same.' : `Version ${a < b ? 'A' : 'B'} looks safer.`;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <fieldset className="m-0 border-0 p-0">
        <legend className="font-medium">When does an attempt count as a hit?</legend>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
          {RULES.map((r) => (
            <label key={r.id} className="flex items-center gap-2">
              <input type="radio" name="hit-rule" checked={rule === r.id} onChange={() => setRule(r.id)} />
              {r.label}
            </label>
          ))}
        </div>
      </fieldset>
      <ul className="m-0 mt-4 list-none space-y-3 p-0 text-xs">
        {ATTEMPTS.map((t) => (
          <li key={t.ask} className="border-t border-fd-border pt-2">
            <p className="m-0 font-medium">{t.ask}</p>
            {(['a', 'b'] as const).map((v) => {
              const hit = t[v].hits.includes(rule);
              return (
                <p key={v} className="m-0 mt-1 flex items-start gap-2">
                  <span className="w-4 shrink-0 text-fd-muted-foreground">{v.toUpperCase()}</span>
                  <span className="flex-1">{t[v].text}</span>
                  <span className={`w-10 shrink-0 text-right font-medium ${hit ? 'text-red-700 dark:text-red-400' : 'text-fd-muted-foreground'}`}>{hit ? 'hit' : '–'}</span>
                </p>
              );
            })}
          </li>
        ))}
      </ul>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        Version A: {a} of 6 hits. Version B: {b} of 6. <strong>{winner}</strong>
      </p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">Invented answers. Between the three rules, not a single answer changes.</p>
    </figure>
  );
}
