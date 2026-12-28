'use client';

import { useState } from 'react';
import { LINES, score, type Exam, type LineId } from '@/lib/onelineless';

const ALL = LINES.map((l) => l.id) as LineId[];
const EXAMS: { id: Exam; label: string }[] = [
  { id: 'small', label: 'Small exam: 40 simple questions' },
  { id: 'broad', label: 'Broad exam: 300 questions, difficult ones too' },
];

export function OneLineLess() {
  const [lines, setLines] = useState<LineId[]>(ALL);
  const [exam, setExam] = useState<Exam>('small');
  const now = score(lines, exam);
  const full = score(ALL, exam);
  const diff = now - full;
  const toggle = (id: LineId) => setLines(ALL.filter((l) => (l === id ? !lines.includes(id) : lines.includes(l))));

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <fieldset className="m-0 border-0 p-0">
        <legend className="font-medium">The prompt. Take lines out, one at a time</legend>
        <div className="mt-2 space-y-1 text-xs">
          {LINES.map((l) => (
            <label key={l.id} className="flex items-start gap-2">
              <input type="checkbox" className="mt-0.5" checked={lines.includes(l.id)} onChange={() => toggle(l.id)} />
              <span className={lines.includes(l.id) ? '' : 'line-through opacity-60'}>{l.text}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="m-0 mt-4 border-0 p-0">
        <legend className="font-medium">Which exam?</legend>
        <div className="mt-2 space-y-1 text-xs">
          {EXAMS.map((e) => (
            <label key={e.id} className="flex items-start gap-2">
              <input type="radio" name="exam" className="mt-0.5" checked={exam === e.id} onChange={() => setExam(e.id)} />
              {e.label}
            </label>
          ))}
        </div>
      </fieldset>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-4 rounded border border-fd-border p-2">
        <strong className="tabular-nums">{now.toFixed(1)}% good.</strong>{' '}
        {lines.length === ALL.length
          ? 'This is the complete prompt, as it is live today.'
          : Math.abs(diff) < 0.05
            ? 'No difference from the complete prompt.'
            : diff > 0
              ? `${diff.toFixed(1)} points better than the complete prompt!`
              : `${(-diff).toFixed(1)} points worse than the complete prompt.`}
      </p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">Invented numbers, without chance. In real life, the same exam gives a slightly different result each time.</p>
    </figure>
  );
}
