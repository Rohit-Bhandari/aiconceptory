'use client';

import { useState } from 'react';
import { ways, type Kept, type Move, type Next, type Task } from '@/lib/newbase';

const TASKS: { id: Task; label: string }[] = [
  { id: 'sort', label: 'Sorting: the right fault code for a note' },
  { id: 'write', label: 'Thinking: a query for the parts database' },
];
const NEXTS: { id: Next; label: string }[] = [
  { id: 'continued', label: 'the old one, trained a little further' },
  { id: 'fresh', label: 'the same shape, but trained from scratch' },
  { id: 'other', label: 'a different shape' },
];
const KEPTS: { id: Kept; label: string }[] = [
  { id: 'labels', label: 'the notes and the right answers' },
  { id: 'inputs', label: 'only the notes' },
  { id: 'nothing', label: 'only the adapter' },
];
const MOVES: Record<Move, string> = {
  keep: 'Keep the old base and the old adapter',
  copy: 'Copy the adapter onto the new base',
  refresh: 'Refresh: the old one labels, the new one learns',
  retrain: 'Retrain on labels from people',
};
const WHY: Record<Move, string> = {
  keep: 'Training again would bring nothing that you could measure.',
  copy: 'It costs nothing, and the exam says that it holds.',
  refresh: 'As good as training again on real labels.',
  retrain: 'Nothing cheaper is good enough.',
};

function Choice<T extends string>({ legend, name, options, value, onChange }: { legend: string; name: string; options: { id: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <fieldset className="m-0 mt-3 border-0 p-0 first:mt-0">
      <legend className="font-medium">{legend}</legend>
      <div className="mt-1 space-y-1 text-xs">
        {options.map((o) => (
          <label key={o.id} className="flex items-start gap-2">
            <input type="radio" name={name} className="mt-0.5" checked={value === o.id} onChange={() => onChange(o.id)} />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function NewBase() {
  const [task, setTask] = useState<Task>('sort');
  const [next, setNext] = useState<Next>('fresh');
  const [kept, setKept] = useState<Kept>('inputs');
  const [oldRuns, setOldRuns] = useState(true);
  const { bare, rows, choice } = ways(task, next, kept, oldRuns);
  const labels = rows.find((r) => r.move === choice)!.labels;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <Choice legend="The task" name="task" options={TASKS} value={task} onChange={setTask} />
      <Choice legend="The new base is …" name="next" options={NEXTS} value={next} onChange={setNext} />
      <Choice legend="From the last training, you have kept …" name="kept" options={KEPTS} value={kept} onChange={setKept} />
      <label className="mt-3 flex items-start gap-2 text-xs">
        <input type="checkbox" className="mt-0.5" checked={oldRuns} onChange={(e) => setOldRuns(e.target.checked)} />
        The old base can still be run
      </label>
      <ul className="m-0 mt-4 list-none space-y-2 p-0 text-xs">
        {rows.map((r) => (
          <li key={r.move} data-testid={r.move} className={r.move === choice ? 'font-semibold' : 'text-fd-muted-foreground'}>
            <span className="flex justify-between gap-3">
              <span>{r.move === choice ? '✓ ' : ''}{MOVES[r.move]}</span>
              <span className="shrink-0 tabular-nums">{r.quality === null ? 'not possible' : `${r.quality}%`}</span>
            </span>
            <svg viewBox="0 0 100 3" preserveAspectRatio="none" className="mt-1 h-1.5 w-full" aria-hidden>
              <rect width={100} height={3} className="fill-fd-border" />
              <rect width={r.quality ?? 0} height={3} className="fill-fd-primary" opacity={r.move === choice ? 1 : 0.45} />
              <line x1={bare} x2={bare} y1={0} y2={3} className="stroke-fd-foreground" strokeWidth={0.6} />
            </svg>
          </li>
        ))}
      </ul>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">Thin mark: the new base without any adapter, {bare}%.</p>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        <strong>{MOVES[choice]}.</strong> {WHY[choice]}
        {labels > 0 ? ` People have to label ${labels.toLocaleString('en-GB')} notes.` : ' No new labels from people.'}
      </p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">Invented numbers, following the pattern of a study with real models (UpgradeBench, 2026).</p>
    </figure>
  );
}
