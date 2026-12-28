'use client';

import { useState } from 'react';
import { score, type Phase, type Plan } from '@/lib/fortyminutes';

const PHASES: { id: Phase; label: string }[] = [
  { id: 'goal', label: 'Goal and numbers' },
  { id: 'data', label: 'Data' },
  { id: 'model', label: 'Model' },
  { id: 'evaluation', label: 'Measuring' },
  { id: 'operation', label: 'Operation' },
];
const PRESETS: { label: string; plan: Plan }[] = [
  { label: 'In love with the model', plan: { goal: 1, data: 4, model: 28, evaluation: 2, operation: 0 } },
  { label: 'Asks for a long time', plan: { goal: 16, data: 9, model: 11, evaluation: 4, operation: 0 } },
  { label: 'The same for everything', plan: { goal: 8, data: 8, model: 8, evaluation: 8, operation: 8 } },
];

export function FortyMinutes() {
  const [plan, setPlan] = useState<Plan>(PRESETS[0].plan);
  const r = score(plan);
  const weakest = Math.min(...PHASES.map((p) => r.marks[p.id]));

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0 font-medium">Divide 40 minutes</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <button key={p.label} type="button" onClick={() => setPlan(p.plan)} className="rounded border border-fd-border px-2 py-1 text-xs hover:bg-fd-accent">
            {p.label}
          </button>
        ))}
      </div>
      <div className="mt-3 space-y-2">
        {PHASES.map((p) => (
          <label key={p.id} className="grid grid-cols-[6.5rem_1fr_3.5rem_3rem] items-center gap-2 text-xs">
            <span>{p.label}</span>
            <input type="range" min={0} max={30} value={plan[p.id]} aria-label={p.label} onChange={(e) => setPlan({ ...plan, [p.id]: Number(e.target.value) })} className="w-full accent-fd-primary" />
            <span className="text-right tabular-nums">{plan[p.id]} min</span>
            <span className="text-right tabular-nums" aria-label={`${r.marks[p.id]} of 4 points`}>{'●'.repeat(r.marks[p.id])}<span className="text-fd-muted-foreground/40">{'●'.repeat(4 - r.marks[p.id])}</span></span>
          </label>
        ))}
        <div className="grid grid-cols-[6.5rem_1fr_3.5rem_3rem] items-center gap-2 text-xs">
          <span>Their questions</span>
          <span className="text-fd-muted-foreground">what is left over</span>
          <span className="text-right tabular-nums">{r.free} min</span>
          <span className="text-right">{'●'.repeat(r.marks.talk)}<span className="text-fd-muted-foreground/40">{'●'.repeat(4 - r.marks.talk)}</span></span>
        </div>
      </div>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        <strong className="tabular-nums">{r.total.toFixed(2)} of 4 points.</strong>{' '}
        {r.free < 0
          ? 'You are still talking when the time is up.'
          : weakest === 1
            ? 'One part is missing completely. Many interviewers turn people down for this alone.'
            : r.free < 5
              ? 'Everything has been said, but nobody could ask you anything.'
              : r.total >= 3
              ? 'Solid. Everything has been said, and there is room for questions.'
              : 'Everything is there, but nothing goes deep enough.'}
      </p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">
        The weights come from a published rubric: 20% each for goal, data and measuring, 15% for the model and for communication, 10% for operation. How many minutes each point takes is our estimate.
      </p>
    </figure>
  );
}
