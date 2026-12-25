'use client';

import { useState } from 'react';
import { pickStack, type Need } from '@/lib/stack-choice';

const START: Need = { place: 'nvidia', users: 'many', provider: false, shared: false, goal: 'easy' };
const QUESTIONS: { [K in keyof Need]: { text: string; options: [Need[K], string][] } } = {
  place: {
    text: 'Where should it run?',
    options: [
      ['laptop', 'my computer'],
      ['cpu', 'server without GPU'],
      ['nvidia', 'NVIDIA server'],
      ['gpu', 'other GPU server'],
    ],
  },
  users: {
    text: 'How many people at once?',
    options: [
      ['one', 'one or two'],
      ['some', 'ten'],
      ['many', 'hundreds'],
    ],
  },
  provider: {
    text: 'May the data go to a provider?',
    options: [
      [true, 'yes'],
      [false, 'no'],
    ],
  },
  shared: {
    text: 'Do many requests begin with the same long text?',
    options: [
      [true, 'yes'],
      [false, 'no'],
    ],
  },
  goal: {
    text: 'What counts most?',
    options: [
      ['easy', 'an easy start'],
      ['speed', 'full control and speed'],
    ],
  },
};

export function StackPicker() {
  const [need, setNeed] = useState<Need>(START);
  const { name, why, also } = pickStack(need);
  const button = 'rounded border border-fd-border px-2 py-0.5 hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <ul className="m-0 list-none space-y-3 p-0">
        {(Object.keys(QUESTIONS) as (keyof Need)[]).map((key) => (
          <li key={key}>
            <p className="m-0">{QUESTIONS[key].text}</p>
            <div className="mt-1 flex flex-wrap gap-1" role="group" aria-label={QUESTIONS[key].text}>
              {(QUESTIONS[key].options as [Need[typeof key], string][]).map(([value, label]) => (
                <button key={label} type="button" aria-pressed={need[key] === value} onClick={() => setNeed({ ...need, [key]: value })} className={button}>
                  {label}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ul>
      <div role="status" data-testid="stack-picker" className="mt-5 border-t border-fd-border pt-4">
        <p className="m-0 text-lg font-semibold">{name}</p>
        <ul className="m-0 mt-2 list-disc space-y-1 pl-5">
          {why.map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
        <p className="m-0 mt-2">
          <span className="font-medium">Also:</span> {also}
        </p>
      </div>
      <p className="m-0 mt-3 text-xs text-fd-muted-foreground">A starting point, not a verdict. As of December 2026. Test with your own model and your own prompts.</p>
    </figure>
  );
}
