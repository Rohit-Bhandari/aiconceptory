'use client';

import { useState } from 'react';
import raw from '@/lib/data/late-interaction.json';
import { bestMatches, type LateCase } from '@/lib/late-interaction';

const CASES = raw as unknown as LateCase[];
const button = 'rounded border border-fd-border px-2 py-0.5 hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';
const MODELS = [
  { key: 'single', name: 'One vector per text', digits: 2 },
  { key: 'late', name: 'Late interaction', digits: 2 },
  { key: 'small', name: 'Small cross-encoder', digits: 1 },
  { key: 'large', name: 'Large cross-encoder', digits: 1 },
] as const;
const show = (x: number, digits: number) => x.toFixed(digits).replace('-', '−');

export function LateInteraction() {
  const [which, setWhich] = useState(1);
  const [word, setWord] = useState(6);
  const c = CASES[which];
  const at = Math.min(word, c.words.length - 1);

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <label className="flex min-w-0 flex-col gap-1">
        <span>Question</span>
        <select
          value={which}
          onChange={(e) => {
            const next = Number(e.currentTarget.value);
            setWhich(next);
            setWord(CASES[next].words.length - 1);
          }}
          className="min-w-0 max-w-full rounded border border-fd-border bg-fd-background px-2 py-1"
        >
          {CASES.map((x, i) => (
            <option key={x.question} value={i}>
              {x.question}
            </option>
          ))}
        </select>
      </label>
      <div className="mt-3 flex flex-wrap items-center gap-1" role="group" aria-label="Word of the question">
        <span className="mr-1">Choose a word:</span>
        {c.words.map((w, i) => (
          <button key={i} type="button" aria-pressed={i === at} onClick={() => setWord(i)} className={button}>
            {w}
          </button>
        ))}
      </div>
      <div role="status" data-testid="late-interaction" className="mt-4 space-y-3">
        {c.passages.map((p, n) => {
          const best = bestMatches(p.similar)[at];
          return (
            <div key={n}>
              <p className="m-0">
                Text {n + 1}
                {n === 0 && ' (the right one)'}: “{c.words[at]}” fits best to <strong>“{p.words[best.word]}”</strong> ({best.value.toFixed(2)})
              </p>
              <p className="m-0 mt-1 flex flex-wrap gap-1">
                {p.words.map((w, i) => (
                  <span
                    key={i}
                    className={`rounded px-1.5 py-0.5 ${i === best.word ? 'outline-2 outline-fd-foreground' : ''}`}
                    style={{ background: `rgb(37 99 235 / ${Math.max(0, Math.min(0.55, (p.similar[at][i] - 0.6) * 1.4)).toFixed(2)})` }}
                  >
                    {w}
                  </span>
                ))}
              </p>
            </div>
          );
        })}
      </div>
      <table className="mt-4 w-full border-collapse text-left tabular-nums" data-testid="late-scores">
        <thead>
          <tr className="border-b border-fd-border">
            <th className="py-1 pr-2 font-semibold">Total score</th>
            <th className="py-1 pr-2 font-semibold">Text 1</th>
            <th className="py-1 pr-2 font-semibold">Text 2</th>
            <th className="py-1 font-semibold">Order</th>
          </tr>
        </thead>
        <tbody>
          {MODELS.map((m) => {
            const [a, b] = c.passages.map((p) => p.scores[m.key]);
            return (
              <tr key={m.key} className="border-b border-fd-border last:border-0">
                <td className="py-1 pr-2">{m.name}</td>
                <td className="py-1 pr-2">{show(a, m.digits)}</td>
                <td className="py-1 pr-2">{show(b, m.digits)}</td>
                <td className={`py-1 font-semibold ${a > b ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>{a > b ? 'right' : 'wrong'}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="m-0 mt-3 text-xs text-fd-muted-foreground">
        Real numbers of four models. Compare only within a row. The stronger the blue, the more similar. The total of late interaction also contains special signs that are not shown here.
      </p>
    </figure>
  );
}
