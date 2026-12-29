'use client';

import { useState } from 'react';
import { BUDGET, PARTS, QUESTIONS, covered, minutes } from '@/lib/tenminutepaper';

export function TenMinutePaper() {
  const [read, setRead] = useState<string[]>([]);
  const [asked, setAsked] = useState(false);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const used = minutes(read), left = BUDGET - used, last = PARTS.find((p) => p.id === read.at(-1));
  const score = QUESTIONS.filter((q, i) => answers[i] === q.right).length, done = Object.keys(answers).length === QUESTIONS.length;
  const again = () => { setRead([]); setAsked(false); setAnswers({}); };
  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0">In <strong>ten minutes</strong>, somebody will ask you about this paper. You can’t read everything: it would take {PARTS.reduce((s, p) => s + p.minutes, 0)}. <strong>What do you read, and in what order?</strong></p>
      <div className="mt-3 h-2 overflow-hidden rounded bg-fd-muted"><div className="h-full bg-fd-primary" style={{ width: `${(100 * used) / BUDGET}%` }} /></div>
      <p data-testid="tmp-left" aria-live="polite" className="m-0 mt-1 text-xs text-fd-muted-foreground tabular-nums">{left} of {BUDGET} minutes left</p>
      <div className="mt-3 grid gap-1.5 sm:grid-cols-2">
        {PARTS.map((p) => {
          const seen = read.includes(p.id);
          return (
            <button key={p.id} type="button" disabled={asked || seen || p.minutes > left} onClick={() => setRead([...read, p.id])} className={`flex justify-between gap-2 rounded border px-2.5 py-1.5 text-left ${seen ? 'border-fd-primary' : 'border-fd-border enabled:hover:bg-fd-muted disabled:opacity-40'}`}>
              <span>{seen && '✓ '}{p.name}</span><span className="shrink-0 text-xs text-fd-muted-foreground">{p.minutes} min</span>
            </button>
          );
        })}
      </div>
      {last && !asked && <p data-testid="tmp-text" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-3 leading-relaxed"><strong>{last.name}.</strong> {last.text}</p>}
      {!asked && <button type="button" disabled={!read.length} onClick={() => setAsked(true)} className="mt-3 rounded border border-fd-border px-3 py-1.5 font-medium enabled:hover:bg-fd-muted disabled:opacity-40">I’m ready. Ask me.</button>}
      {asked && (
        <div className="mt-4 space-y-4">
          <p className="m-0">What you have read covers <strong data-testid="tmp-covered">{covered(read)} of the 5</strong> questions.</p>
          {QUESTIONS.map((q, i) => (
            <fieldset key={q.ask} disabled={answers[i] !== undefined}>
              <legend className="font-medium">{q.ask}</legend>
              <div className="mt-1 space-y-1">{q.options.map((o, j) => <label key={o} className={`flex items-start gap-1.5 ${answers[i] !== undefined && j === q.right ? 'font-medium text-emerald-600 dark:text-emerald-500' : ''}`}><input type="radio" name={`tmp-${i}`} className="mt-1" checked={answers[i] === j} onChange={() => setAnswers({ ...answers, [i]: j })} /><span>{o}</span></label>)}</div>
              {answers[i] !== undefined && <p className="m-0 mt-1 text-xs text-fd-muted-foreground">{answers[i] === q.right ? (q.from.some((x) => read.includes(x)) ? 'Right. ' : 'Right, but guessed: you hadn’t read this part. ') : 'Not right. '}{q.why}</p>}
            </fieldset>
          ))}
          {done && <p data-testid="tmp-score" className="m-0 rounded border border-fd-border p-2"><strong>{score} of 5.</strong> {read.includes('intro') ? 'The introduction cost three minutes, and didn’t answer any question.' : 'You left out the introduction, and nobody noticed.'}</p>}
          <button type="button" onClick={again} className="rounded border border-fd-border px-3 py-1.5 hover:bg-fd-muted">Read it differently</button>
        </div>
      )}
      <p className="m-0 mt-3 text-xs text-fd-muted-foreground">The paper is invented. The traps in it aren’t.</p>
    </figure>
  );
}
