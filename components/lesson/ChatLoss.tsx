'use client';

import { useState } from 'react';
import data from '@/lib/data/chat-loss.json';

const GREEN = '#15803d';
const END = '<|im_end|>';

/** Average loss over the graded tokens. The first token is never predicted, so it has no loss. */
export function averageLoss(losses: (number | null)[], graded: number[], everything: boolean): { mean: number; count: number } {
  let [sum, count] = [0, 0];
  losses.forEach((l, i) => {
    if (l !== null && (everything || graded[i])) {
      sum += l;
      count += 1;
    }
  });
  return { mean: sum / count, count };
}

const show = (t: string) => t.replace(/\n/g, '↵').replace(/^ /, '␣');

export function ChatLoss() {
  const [c, setC] = useState(0);
  const [after, setAfter] = useState(false);
  const [everything, setEverything] = useState(false);
  const { tokens, graded, before, after: tuned } = data[c];
  const losses = after ? tuned : before;
  const { mean, count } = averageLoss(losses, graded, everything);
  const own = losses.reduce<number>((s, l, i) => s + (l !== null && !graded[i] ? l : 0), 0);
  const promptShare = everything ? own / (mean * count) : 0;
  const last = tokens.lastIndexOf(END);
  const endChance = 100 * Math.exp(-(losses[last] as number));
  const button = 'rounded border border-fd-border px-2 py-0.5 hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0">A chat as the model sees it. Green tokens are graded; the number is the loss (how surprised the model is).</p>
      <div className="mt-3 flex flex-wrap gap-1" role="group" aria-label="Conversation">
        {data.map((x, i) => (
          <button key={x.name} type="button" aria-pressed={i === c} onClick={() => setC(i)} className={button}>
            {x.name}
          </button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1" role="group" aria-label="Grade">
        <span className="mr-1">Grade:</span>
        <button type="button" aria-pressed={!everything} onClick={() => setEverything(false)} className={button}>
          only the answers
        </button>
        <button type="button" aria-pressed={everything} onClick={() => setEverything(true)} className={button}>
          every token
        </button>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1" role="group" aria-label="Model">
        <span className="mr-1">Model:</span>
        <button type="button" aria-pressed={!after} onClick={() => setAfter(false)} className={button}>
          before fine-tuning
        </button>
        <button type="button" aria-pressed={after} onClick={() => setAfter(true)} className={button}>
          after 100 steps
        </button>
      </div>
      <ol className="m-0 mt-4 flex list-none flex-wrap gap-1 p-0" aria-label="Tokens">
        {tokens.map((t, i) => {
          const loss = losses[i];
          const on = loss !== null && (everything || graded[i] === 1);
          const strength = on ? Math.round(12 + 48 * Math.min(1, (loss as number) / 8)) : 0;
          return (
            <li
              key={i}
              data-graded={on}
              className={`flex flex-col items-center rounded border px-1 py-0.5 leading-tight ${on ? '' : 'border-fd-border text-fd-muted-foreground'}`}
              style={on ? { borderColor: GREEN, background: `color-mix(in srgb, ${GREEN} ${strength}%, transparent)` } : undefined}
            >
              <code className="text-xs">{show(t)}</code>
              <span className="text-[0.7rem] tabular-nums">{on ? (loss as number).toFixed(1) : '–'}</span>
            </li>
          );
        })}
      </ol>
      <div role="status" data-testid="chat-loss" className="mt-4">
        <p className="m-0 text-lg font-semibold tabular-nums">Average loss {mean.toFixed(2)}</p>
        <p className="m-0 mt-1 tabular-nums">
          {count} of {tokens.length} tokens are graded.
          {everything && ` ${Math.round(100 * promptShare)}% of the training signal comes from text that the model never has to write.`}
        </p>
        <p className="m-0 mt-1 tabular-nums">
          Chance that it ends the last answer here: {endChance < 0.1 ? 'below 0.1' : endChance.toFixed(endChance < 10 ? 1 : 0)}%.
        </p>
      </div>
      <p className="m-0 mt-3 text-xs text-fd-muted-foreground">
        ↵ is a line break, ␣ a space. Real numbers from SmolLM2-135M, before and after the training in the notebook.
      </p>
    </figure>
  );
}
