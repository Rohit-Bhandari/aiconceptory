'use client';

import { useState } from 'react';
import data from '@/lib/data/grpo-stages.json';
import { groupAdvantages } from '@/lib/preference';

const [GOOD, BAD] = ['text-green-700 dark:text-green-400', 'text-red-700 dark:text-red-400'];
const final = (t: string) => (t.includes('#') ? t.split('#').pop()!.replace('.', '') : '');

export function GrpoGroup() {
  const [p, setP] = useState(1);
  const [s, setS] = useState(0);
  const puzzle = data.puzzles[p];
  const stage = data.stages[s];
  const texts = stage.groups[p];
  const rewards = texts.map((t) => (final(t) === puzzle.solution ? 1 : 0));
  const advantages = groupAdvantages(rewards);
  const right = rewards.reduce<number>((a, b) => a + b, 0);
  const flat = right === 0 || right === rewards.length;
  const button = 'rounded border border-fd-border px-2 py-0.5 hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0">
        Work from left to right and keep only the last digit. The model may write its steps before the <code>#</code>, but only the digit after it is checked.
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-1" role="group" aria-label="Puzzle">
        <span className="mr-1">Puzzle:</span>
        {data.puzzles.map((x, i) => (
          <button key={x.question} type="button" aria-pressed={i === p} onClick={() => setP(i)} className={`${button} font-mono`}>
            {x.question.replace(/\*/g, '×')}
          </button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1" role="group" aria-label="Training updates">
        <span className="mr-1">GRPO updates:</span>
        {data.stages.map((x, i) => (
          <button key={x.update} type="button" aria-pressed={i === s} onClick={() => setS(i)} className={`${button} tabular-nums`}>
            {x.update}
          </button>
        ))}
      </div>
      <p className="m-0 mt-4">
        Eight answers from the model. The right one is <strong>{puzzle.solution}</strong>:
      </p>
      <ul className="m-0 mt-2 grid list-none gap-1 p-0 sm:grid-cols-2">
        {texts.map((t, i) => {
          const color = rewards[i] ? GOOD : BAD;
          return (
            <li key={i} className="flex items-center gap-2 rounded border border-fd-border px-2 py-1" data-reward={rewards[i]}>
              <code className="w-24 shrink-0">{t}</code>
              <span className={`w-16 shrink-0 ${color}`}>
                {rewards[i] ? 'right' : 'wrong'}
              </span>
              <span className="tabular-nums">
                {flat ? '0.00' : `${advantages[i] > 0 ? '+' : '−'}${Math.abs(advantages[i]).toFixed(2)}`}
                {!flat && (advantages[i] > 0 ? ' ▲ more' : ' ▼ less')}
              </span>
            </li>
          );
        })}
      </ul>
      <div role="status" data-testid="grpo-group" className="mt-4 tabular-nums">
        <p className="m-0">
          {right} of 8 right.{' '}
          {right === 0 && 'All are equally wrong, so there is nothing to learn from this group.'}
          {right === 8 && 'All are equally right, so there is nothing to learn from this group.'}
          {!flat && 'Right answers are pushed up, wrong ones down.'}
        </p>
        <p className="m-0 mt-2 text-lg font-semibold">On 1,000 new puzzles: {stage.right.toFixed(0)}% right</p>
        <p className="m-0 mt-1">
          The model writes its steps in {stage.steps.toFixed(0)}% of its answers and uses {stage.signs} signs per answer.
        </p>
      </div>
      <p className="m-0 mt-3 text-xs text-fd-muted-foreground">
        Real answers from the tiny model in the notebook. The number is the advantage: how far an answer is above or below its own group.
      </p>
    </figure>
  );
}
