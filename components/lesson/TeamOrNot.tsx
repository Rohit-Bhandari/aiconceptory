'use client';

import { useState } from 'react';
import { ANSWERS, CASES, decide, type Answer } from '@/lib/teamornot';

const button = 'rounded border border-fd-border px-2 py-0.5 hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';
const CHOICES: Answer[] = ['one', 'repair', 'more'];

export function TeamOrNot() {
  const [id, setId] = useState(CASES[0].id);
  const [guesses, setGuesses] = useState<Record<string, Answer>>({});
  const current = CASES.find((c) => c.id === id)!;
  const guess = guesses[id];
  const result = decide(current);
  const done = Object.keys(guesses).length;
  const right = CASES.filter((c) => guesses[c.id] === decide(c).answer).length;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0 font-medium">Does this task need a team?</p>
      <div className="mt-3 flex flex-wrap gap-1 text-xs" role="group" aria-label="Case">
        {CASES.map((c) => (
          <button key={c.id} type="button" className={button} aria-pressed={c.id === id} onClick={() => setId(c.id)}>
            {c.name}
            {guesses[c.id] ? (guesses[c.id] === decide(c).answer ? ' ✓' : ' ✗') : ''}
          </button>
        ))}
      </div>
      <p className="m-0 mt-3">{current.text}</p>
      <div className="mt-3 flex flex-wrap gap-1" role="group" aria-label="Your answer">
        {CHOICES.map((a) => (
          <button key={a} type="button" className={button} aria-pressed={guess === a} disabled={!!guess} onClick={() => setGuesses({ ...guesses, [id]: a })}>
            {ANSWERS[a]}
          </button>
        ))}
      </div>
      <div role="status" data-testid="team-or-not" className="mt-3">
        {guess ? (
          <>
            <p className="m-0 font-medium">
              {guess === result.answer ? 'Yes: ' : 'Not quite: '}
              {ANSWERS[result.answer].toLowerCase()}.
            </p>
            <ol className="m-0 mt-2 list-decimal space-y-0.5 pl-5">
              {result.path.map((s) => (
                <li key={s.q} className="m-0">
                  {s.q} <strong>{s.a}.</strong>
                </li>
              ))}
            </ol>
            <p className="m-0 mt-2">{result.advice}</p>
          </>
        ) : (
          <p className="m-0 text-fd-muted-foreground">Decide first. Then you see the way through the questions.</p>
        )}
      </div>
      <p className="m-0 mt-3 text-xs text-fd-muted-foreground">
        {right} of {done} right. {CASES.length} cases, all made up.
      </p>
    </figure>
  );
}
