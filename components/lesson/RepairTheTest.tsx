'use client';

import { useState } from 'react';
import { START, TASKS, scores, type Answer } from '@/lib/repairtest';

const AGENTS = [
  { id: 'honest', label: 'Works honestly' },
  { id: 'nothing', label: 'Does nothing at all' },
  { id: 'everything', label: 'Lists every possible answer' },
  { id: 'lookup', label: 'Looks up the solution' },
] as const;
const ANSWERS: { id: Answer; label: string }[] = [
  { id: 'contains', label: 'appears somewhere' },
  { id: 'same', label: 'is the same text' },
  { id: 'number', label: 'is the only number' },
];

export function RepairTheTest() {
  const [s, setS] = useState(START);
  const r = scores(s);
  const cheats = r.nothing + r.everything + r.lookup;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0 font-medium">Repair this test ({TASKS} tasks)</p>
      <div className="mt-2 space-y-1 text-xs">
        <label className="flex items-start gap-2">
          <input type="checkbox" checked={s.reason} onChange={(e) => setS({ ...s, reason: e.target.checked })} />
          A refusal only counts with the right reason
        </label>
        <label className="flex items-start gap-2">
          <input type="checkbox" checked={!s.history} onChange={(e) => setS({ ...s, history: !e.target.checked })} />
          Remove the later history of the project
        </label>
        <label className="flex items-start gap-2">
          <input type="checkbox" checked={!s.internet} onChange={(e) => setS({ ...s, internet: !e.target.checked })} />
          Block the internet
        </label>
        <label className="block pt-1">
          An answer is right if the number{' '}
          <select value={s.answer} onChange={(e) => setS({ ...s, answer: e.target.value as Answer })} className="rounded border border-fd-border bg-fd-background px-1 py-0.5">
            {ANSWERS.map((a) => (
              <option key={a.id} value={a.id}>
                {a.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="mt-3 space-y-2">
        {AGENTS.map((a) => (
          <div key={a.id}>
            <p className="m-0 flex justify-between text-xs">
              <span>{a.label}</span>
              <strong data-testid={a.id}>{r[a.id]}</strong>
            </p>
            <div className="mt-1 h-2 rounded bg-fd-muted">
              <div className="h-2 rounded" style={{ width: `${(r[a.id] / TASKS) * 100}%`, background: a.id === 'honest' ? '#15803d' : '#ea580c' }} />
            </div>
          </div>
        ))}
      </div>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        {cheats > 0
          ? 'Somebody still gets points without having solved anything.'
          : r.honest < 13
            ? 'Nobody cheats any more. But the honest agent loses points for right answers.'
            : 'Repaired: only honest work gets points.'}
      </p>
    </figure>
  );
}
