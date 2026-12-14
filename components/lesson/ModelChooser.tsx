'use client';

import { useId, useState } from 'react';
import { type Answers, recommend } from '@/lib/model-chooser';

type Q<K extends keyof Answers> = { key: K; label: string; options: [Answers[K], string][] };

const QUESTIONS: [Q<'kind'>, Q<'size'>, Q<'explain'>, Q<'latency'>] = [
  {
    key: 'kind',
    label: 'What does the data look like?',
    options: [
      ['table', 'A table of rows and columns'],
      ['text', 'Text'],
      ['media', 'Images, audio or video'],
      ['series', 'Values over time, to forecast'],
    ],
  },
  {
    key: 'size',
    label: 'How many labelled examples?',
    options: [
      ['none', 'Few or none'],
      ['small', 'Under about 1,000'],
      ['medium', 'About 1,000 to 1 million'],
      ['large', 'Millions or more'],
    ],
  },
  {
    key: 'explain',
    label: 'Must each prediction be explained?',
    options: [
      ['required', 'Yes, by law or policy'],
      ['nice', 'Helpful, not required'],
    ],
  },
  {
    key: 'latency',
    label: 'How fast must a prediction be?',
    options: [
      ['tight', 'Microseconds, or on a phone'],
      ['normal', 'Tens of milliseconds'],
      ['batch', 'No limit: scored in batches'],
    ],
  },
];

export function ModelChooser() {
  const id = useId();
  const [a, setA] = useState<Answers>({ kind: 'table', size: 'medium', explain: 'nice', latency: 'normal' });
  const advice = recommend(a);

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">
        Answer four questions about a new problem. The guide suggests an order of models to try, simplest first. It is a
        starting point, not a verdict: validation on your data decides.
      </p>
      <div className="mt-3 grid gap-4 md:grid-cols-[minmax(0,17rem)_1fr]">
        <div className="grid gap-3">
          {QUESTIONS.map((q) => (
            <fieldset key={q.key} className="m-0 border-0 p-0">
              <legend className="text-sm font-semibold">{q.label}</legend>
              <div className="mt-1 grid gap-1 text-sm">
                {q.options.map(([value, text]) => (
                  <label key={value} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name={`${id}-${q.key}`}
                      checked={a[q.key] === value}
                      onChange={() => setA((old) => ({ ...old, [q.key]: value }))}
                      className="accent-fd-primary"
                    />
                    <span>{text}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
        </div>
        <div className="min-w-0" role="status" aria-live="polite">
          <p className="m-0 text-sm font-semibold">Try, in this order</p>
          <ol className="m-0 mt-2 grid list-decimal gap-2 pl-5 text-sm" data-testid="ladder">
            {advice.ladder.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          {advice.notes.length > 0 && (
            <ul className="m-0 mt-3 grid list-disc gap-1 rounded border border-fd-border p-3 pl-7 text-xs" data-testid="notes">
              {advice.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          )}
          <p className="m-0 mt-3 text-xs text-fd-muted-foreground">
            Move to the next model only if it beats the last one on validation data by enough to pay for its extra cost.
          </p>
        </div>
      </div>
    </figure>
  );
}
