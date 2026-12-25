'use client';

import { useState } from 'react';
import data from '@/lib/data/votes.json';
import { countVotes } from '@/lib/votes';

export function VoteReplay() {
  const [task, setTask] = useState(0);
  const [n, setN] = useState(1);
  const { question, right, answers } = data.tasks[task];
  const votes = countVotes(answers.slice(0, n));
  const [winner] = votes;
  const tie = votes.length > 1 && votes[1].count === winner.count;
  const button = 'rounded border border-fd-border px-2 py-0.5 tabular-nums hover:bg-fd-accent disabled:opacity-40 aria-pressed:border-fd-foreground aria-pressed:font-semibold';

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Task">
        <span className="mr-1">Task:</span>
        {data.tasks.map((t, i) => (
          <button
            key={t.question}
            type="button"
            aria-pressed={i === task}
            onClick={() => {
              setTask(i);
              setN(1);
            }}
            className={button}
          >
            {i + 1}
          </button>
        ))}
      </div>
      <p className="m-0 mt-3">{question}</p>
      <div className="mt-3 flex flex-wrap items-center gap-1">
        <button type="button" onClick={() => setN(n + 1)} disabled={n === answers.length} className={button}>
          ask once more
        </button>
        <button type="button" onClick={() => setN(answers.length)} disabled={n === answers.length} className={button}>
          all {answers.length}
        </button>
        <button type="button" onClick={() => setN(1)} disabled={n === 1} className={button}>
          start again
        </button>
      </div>
      <p className="m-0 mt-3 tabular-nums">Answers so far: {answers.slice(0, n).map((a) => a ?? 'none').join(', ')}</p>
      <ul className="m-0 mt-3 list-none space-y-1 p-0">
        {votes.slice(0, 5).map((v) => (
          <li key={v.value} className="flex items-center gap-2 tabular-nums">
            <span className="w-14 shrink-0 text-right font-medium">{v.value}</span>
            <span className="h-4 rounded-sm" style={{ width: `${(70 * v.count) / answers.length}%`, background: v.value === right ? '#15803d' : '#ea580c' }} />
            <span>{v.count}</span>
          </li>
        ))}
      </ul>
      <div role="status" data-testid="vote-replay" className="mt-4 tabular-nums">
        <p className="m-0 text-lg font-semibold">
          {!winner ? 'No readable answer yet' : tie ? 'A tie' : `The vote says ${winner.value}, which is ${winner.value === right ? 'right' : 'wrong'}`}
        </p>
        <p className="m-0 mt-1">
          {winner ? `${Math.round((100 * winner.count) / n)}% of ${n} ${n === 1 ? 'answer' : 'answers'} for the leader. ` : ''}The right result is {right}.
        </p>
      </div>
      <p className="m-0 mt-3 text-xs text-fd-muted-foreground">Recorded answers of Qwen2.5-1.5B-Instruct with steps, at temperature 0.7. Green is right. {votes.length > 5 ? 'Only the five most frequent results are shown.' : ''}</p>
    </figure>
  );
}
