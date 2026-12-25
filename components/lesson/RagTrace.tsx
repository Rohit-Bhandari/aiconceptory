'use client';

import { useState } from 'react';
import data from '@/lib/data/rag-trace.json';
import { verdict } from '@/lib/rag-trace';

const KINDS = [...new Set(data.questions.map((q) => q.kind))];
const REPAIR: Record<string, string> = {
  'one fact': 'This is what RAG is made for.',
  'two passages': 'Repair: take more passages, or search a second time with what the first search found.',
  'old and new': 'Repair: take old versions out of the search. Try “top 3, only current”.',
  'all passages': 'Repair: keep the boats as a table and let the model write a query. This gave 6 of 6.',
  'not there': 'Here the right answer is “I don’t know”.',
};
const TEXT = {
  right: 'The answer is right.',
  memory: 'Wrong. The model answers from memory, and it has never seen these documents.',
  search: 'Wrong, and the search is to blame: needed passages were not found.',
  model: 'Wrong, although everything needed was there. The search is not to blame.',
};

export function RagTrace() {
  const [question, setQuestion] = useState(13);
  const [setting, setSetting] = useState(2);
  const q = data.questions[question];
  const s = data.settings[setting];
  const found = s.found ? s.found[question] : null;
  const result = verdict(s.ok[question], q.needs, found);
  const same = data.questions.map((x, i) => (x.kind === q.kind ? i : -1)).filter((i) => i >= 0);
  const missing = found ? q.needs.filter((n) => !found.includes(n)) : [];
  const button = 'rounded border border-fd-border px-2 py-0.5 tabular-nums hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <label className="block">
        Question
        <select value={question} onChange={(e) => setQuestion(Number(e.target.value))} className="mt-1 block w-full rounded border border-fd-border bg-fd-background px-2 py-1">
          {KINDS.map((kind) => (
            <optgroup key={kind} label={kind}>
              {data.questions.map((x, i) => x.kind === kind && <option key={x.q} value={i}>{x.q}</option>)}
            </optgroup>
          ))}
        </select>
      </label>
      <p className="m-0 mt-3">Passages for the model</p>
      <div className="mt-1 flex flex-wrap gap-1" role="group" aria-label="Passages for the model">
        {data.settings.map((x, i) => (
          <button key={x.name} type="button" aria-pressed={i === setting} onClick={() => setSetting(i)} className={button}>
            {x.name}
          </button>
        ))}
      </div>

      <p className="m-0 mt-4 font-semibold">Retrieve</p>
      {found ? (
        <ol className="m-0 mt-1 max-h-60 list-none space-y-1 overflow-y-auto p-0" tabIndex={0} aria-label="Passages found">
          {found.map((d) => (
            <li key={d} className={`rounded border-l-4 bg-fd-muted px-2 py-1 ${q.needs.includes(d) ? 'border-green-700' : 'border-fd-border'}`}>
              <span className="font-medium">{data.docs[d][0]}</span>
              {q.needs.includes(d) && <span className="text-green-700 dark:text-green-400"> (needed)</span>}
              <span className="block text-xs text-fd-muted-foreground">{data.docs[d][1]}</span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="m-0 mt-1 text-fd-muted-foreground">No search. The model gets only the question.</p>
      )}
      {missing.length > 0 && (
        <p className="m-0 mt-2 text-red-700 dark:text-red-400">
          Not found: {missing.length > 3 ? `${missing.length} of the ${q.needs.length} needed passages` : missing.map((n) => data.docs[n][0]).join('; ')}
        </p>
      )}

      <p className="m-0 mt-4 font-semibold">Generate</p>
      <p className="m-0 mt-1 rounded bg-fd-muted px-2 py-1">{s.answers[question]}</p>
      <div role="status" data-testid="rag-trace" className="mt-3">
        <p className={`m-0 font-semibold ${result === 'right' ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>{TEXT[result]}</p>
        <p className="m-0 mt-1 tabular-nums">
          Questions of the kind “{q.kind}” with this setting: {same.filter((i) => s.ok[i]).length} of {same.length} right. {REPAIR[q.kind]}
        </p>
      </div>
      <p className="m-0 mt-3 text-xs text-fd-muted-foreground">Recorded answers of Qwen2.5-1.5B-Instruct, a small model, with 26 invented documents and 30 questions.</p>
    </figure>
  );
}
