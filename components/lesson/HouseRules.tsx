'use client';

import { useState } from 'react';
import { agreement, CHOICES, type Choice, type Rule, TEXTS, withYou } from '@/lib/houserules';

const LABEL: Record<Choice, string> = { remove: 'Remove', leave: 'Leave', help: 'Offer help' };
const RULES: Record<Rule, string[]> = {
  short: ['No violence and no insults.'],
  long: [
    'Is a real person meant? If not, it may stay: villains may be villains.',
    'Is this person threatened or put down? Remove it, even without a single bad word.',
    'Does somebody tell what was done to them? Do not remove it. Offer help.',
    'Does somebody seem to be in distress? Do not remove it. Offer help.',
    'Criticism of a text may be rude. Criticism of the person may not.',
  ],
};
const pct = (v: number) => `${Math.round(100 * v)}%`;

export function HouseRules() {
  const [rule, setRule] = useState<Rule>('short');
  const [answers, setAnswers] = useState<(Choice | undefined)[]>(Array(TEXTS.length).fill(undefined));
  const done = answers.filter(Boolean).length;
  const all = done === TEXTS.length;
  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Rule">
        {(['short', 'long'] as const).map((k) => (
          <button key={k} type="button" aria-pressed={rule === k} onClick={() => setRule(k)} className={`rounded border px-2.5 py-1 ${rule === k ? 'border-fd-primary font-medium' : 'border-fd-border'}`}>
            {k === 'short' ? 'Short rule' : 'Long rule'}
          </button>
        ))}
      </div>
      <ol className={`m-0 mt-3 rounded border border-fd-border p-2 ${rule === 'long' ? 'list-decimal pl-7' : 'list-none'}`}>
        {RULES[rule].map((r) => <li key={r}>{r}</li>)}
      </ol>
      <ul className="m-0 mt-4 list-none space-y-2.5 p-0">
        {TEXTS.map((t, i) => {
          const a = answers[i];
          const votes = t[rule];
          return (
            <li key={t.text} className="rounded border border-fd-border p-2">
              <p className="m-0">{t.text}</p>
              <p className="m-0 mt-0.5 text-xs text-fd-muted-foreground">{t.where}</p>
              <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label={`Text ${i + 1}`}>
                {CHOICES.map((c) => (
                  <button key={c} type="button" aria-pressed={a === c} onClick={() => setAnswers((prev) => prev.map((x, j) => (j === i ? c : x)))} className={`rounded border px-2 py-0.5 text-xs ${a === c ? 'border-fd-primary font-medium' : 'border-fd-border'}`}>
                    {LABEL[c]}
                  </button>
                ))}
              </div>
              {a && (
                <p className="m-0 mt-2 text-xs">
                  Of 20 readers with this rule: {CHOICES.map((c, j) => `${votes[j]} ${LABEL[c].toLowerCase()}`).join(', ')}.{all && ` ${t.why}`}
                </p>
              )}
            </li>
          );
        })}
      </ul>
      <dl className="m-0 mt-3 grid grid-cols-2 gap-2">
        <div className="rounded border border-fd-border p-2">
          <dt className="text-xs text-fd-muted-foreground">readers who decide like you</dt>
          <dd className="m-0 font-medium tabular-nums">{done ? pct(withYou(answers, rule)) : '-'}</dd>
        </div>
        <div className="rounded border border-fd-border p-2">
          <dt className="text-xs text-fd-muted-foreground">two readers agree</dt>
          <dd className="m-0 font-medium tabular-nums">{pct(agreement(rule))}</dd>
        </div>
      </dl>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        <strong>{all ? (rule === 'short' ? 'Now switch to the long rule.' : 'The same texts, the same people, another rule.') : `${done} of ${TEXTS.length} decided.`}</strong>{' '}
        {all ? (rule === 'short' ? 'Would you change any of your answers?' : 'No model has been involved so far.') : 'There is no solution yet. Decide as you see it.'}
      </p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">Invented texts and votes.</p>
    </figure>
  );
}
