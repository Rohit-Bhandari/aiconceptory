'use client';

import { useId, useState } from 'react';
import { dashboard, type Clicks } from '@/lib/feedback-bias';

const button = 'rounded border border-fd-border px-2 py-0.5 text-xs hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';
const PRESETS: { label: string; v: Clicks; note: string }[] = [
  { label: 'Normal week', v: { wrong: 10, up: 1, down: 5 }, note: 'Annoyed people click more often. So the dashboard looks far too bad.' },
  { label: 'We ask for a thumbs up', v: { wrong: 10, up: 10, down: 5 }, note: 'The answers are exactly as before. Only the clicks have changed.' },
  { label: 'Worse, and people gave up', v: { wrong: 20, up: 1, down: 1 }, note: 'Twice as many wrong answers. But the dashboard looks better than in the normal week.' },
];
const FIELDS: { key: keyof Clicks; label: string; max: number }[] = [
  { key: 'wrong', label: 'Really wrong answers', max: 50 },
  { key: 'up', label: 'Good answer: click thumbs up', max: 20 },
  { key: 'down', label: 'Wrong answer: click thumbs down', max: 20 },
];

export function FeedbackBias() {
  const id = useId();
  const [v, setV] = useState<Clicks>(PRESETS[0].v);
  const d = dashboard(v);
  const shown = d.badShare === null ? null : Math.round(d.badShare);
  const preset = PRESETS.find((p) => p.v.wrong === v.wrong && p.v.up === v.up && p.v.down === v.down);

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0 font-medium">10,000 answers. What does the dashboard show?</p>
      <div className="mt-2 flex flex-wrap gap-1" role="group" aria-label="Examples">
        {PRESETS.map((p) => (
          <button key={p.label} type="button" className={button} aria-pressed={p === preset} onClick={() => setV(p.v)}>
            {p.label}
          </button>
        ))}
      </div>
      {FIELDS.map((f) => (
        <div key={f.key} className="mt-3">
          <label htmlFor={`${id}-${f.key}`} className="flex justify-between gap-2">
            <span>{f.label}</span>
            <strong>{v[f.key]}%</strong>
          </label>
          <input
            id={`${id}-${f.key}`}
            type="range"
            min={0}
            max={f.max}
            value={v[f.key]}
            onChange={(e) => setV({ ...v, [f.key]: Number(e.target.value) })}
            className="mt-1 w-full"
          />
        </div>
      ))}
      <div role="status" data-testid="feedback-bias" className="mt-4 rounded bg-fd-muted p-3">
        <p className="m-0">
          👍 {d.ups} 👎 {d.downs}
        </p>
        {[
          { name: 'Dashboard', value: shown, color: 'bg-red-600' },
          { name: 'Truth', value: v.wrong, color: 'bg-fd-foreground' },
        ].map((b) => (
          <div key={b.name} className="mt-2">
            <span>
              {b.name}: <strong>{b.value === null ? 'no clicks' : `${b.value}% bad`}</strong>
            </span>
            <div className="mt-1 h-2 rounded bg-fd-border" aria-hidden>
              <div className={`h-2 rounded ${b.color}`} style={{ width: `${b.value ?? 0}%` }} />
            </div>
          </div>
        ))}
        {preset && <p className="m-0 mt-2 font-medium">{preset.note}</p>}
      </div>
    </figure>
  );
}
