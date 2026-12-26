'use client';

import { useState } from 'react';
import { CASES, SHOWN, argument, runLoop, type CaseId, type Guards, type Reason } from '@/lib/stoploop';

const button = 'rounded border border-fd-border px-2 py-0.5 text-xs hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';
const GUARDS: { key: keyof Guards; name: string }[] = [
  { key: 'steps', name: 'At most 15 steps' },
  { key: 'repeats', name: 'Same call three times in a row' },
  { key: 'same', name: '… and ignore the spelling' },
  { key: 'money', name: 'At most 20,000 tokens' },
];
const WHY: Record<Reason, string> = {
  finished: 'The model is finished. No guard had to help.',
  repeat: 'Stopped: the same call for the third time.',
  steps: 'Stopped by the limit of 15 steps.',
  money: 'Stopped by the limit of 20,000 tokens.',
  never: `Still running after ${SHOWN} steps. Nothing stops it.`,
};

export function StopLoop() {
  const [id, setId] = useState<CaseId>('down');
  const [guards, setGuards] = useState<Guards>({ steps: false, repeats: false, same: false, money: false });
  const r = runLoop(id, guards);
  const shown = Math.min(r.steps, 6);

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0 font-medium">What happens to the agent?</p>
      <div className="mt-2 flex flex-wrap gap-1" role="group" aria-label="Situation">
        {CASES.map((c) => (
          <button key={c.id} type="button" className={button} aria-pressed={c.id === id} onClick={() => setId(c.id)}>
            {c.name}
          </button>
        ))}
      </div>
      <p className="m-0 mt-4 font-medium">Your guards</p>
      <div className="mt-2 grid gap-1 sm:grid-cols-2">
        {GUARDS.map((g) => (
          <label key={g.key} className="flex items-center gap-2">
            <input type="checkbox" checked={guards[g.key]} onChange={(e) => setGuards({ ...guards, [g.key]: e.target.checked })} />
            {g.name}
          </label>
        ))}
      </div>
      <ol className="m-0 mt-4 list-none space-y-0.5 p-0 font-mono text-xs">
        {Array.from({ length: shown }, (_, i) => (
          <li key={i}>
            {i + 1}. {id === 'normal' ? (i === 5 ? 'answer: "Here is your invoice."' : `useful call ${i + 1}`) : `get_invoice("${argument(id, i + 1)}") → Error: timeout`}
          </li>
        ))}
        {r.steps > shown && <li>… {r.steps - shown} more</li>}
      </ol>
      <div role="status" data-testid="stop-loop" className="mt-4 rounded bg-fd-muted p-3">
        <p className="m-0 font-medium">{WHY[r.reason]}</p>
        <p className="m-0 mt-1">
          <strong>{r.steps}</strong> steps, <strong>{r.tokens.toLocaleString('en-US')}</strong> tokens.
        </p>
      </div>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">Each step adds about 250 tokens, and the whole conversation is read again each time.</p>
    </figure>
  );
}
