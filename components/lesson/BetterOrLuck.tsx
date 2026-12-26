'use client';

import { useId, useState } from 'react';
import { luck } from '@/lib/rag-eval';

const button = 'rounded border border-fd-border px-2 py-0.5 text-xs hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';
const PRESETS = [
  [8, 4],
  [8, 1],
  [30, 20],
  [25, 10],
];

export function BetterOrLuck() {
  const id = useId();
  const [better, setBetter] = useState(8);
  const [worse, setWorse] = useState(4);
  const p = luck(better, worse);
  const cases = 100 * p < 1 ? 'fewer than 1' : `about ${Math.round(100 * p)}`;
  const verdict =
    better === worse
      ? 'No difference at all.'
      : p >= 0.05
        ? 'This can easily be luck. You need more questions, or a larger difference.'
        : better > worse
          ? 'This is hardly luck. The new version is probably better.'
          : 'This is hardly luck. The new version is probably worse.';

  const slider = (label: string, value: number, set: (v: number) => void, color: string, name: string) => (
    <div className="mt-3">
      <label htmlFor={`${id}-${name}`} className="flex justify-between gap-2">
        <span>{label}</span>
        <strong>{value}</strong>
      </label>
      <input id={`${id}-${name}`} type="range" min={0} max={30} value={value} onChange={(e) => set(Number(e.target.value))} className="mt-1 w-full" />
      <div className="h-2 rounded bg-fd-muted" aria-hidden>
        <div className={`h-2 rounded ${color}`} style={{ width: `${(100 * value) / 30}%` }} />
      </div>
    </div>
  );

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0 font-medium">Better, or only luck?</p>
      <div className="mt-2 flex flex-wrap gap-1" role="group" aria-label="Examples">
        {PRESETS.map(([b, w]) => (
          <button
            key={`${b}-${w}`}
            type="button"
            className={button}
            aria-pressed={b === better && w === worse}
            onClick={() => {
              setBetter(b);
              setWorse(w);
            }}
          >
            {b} against {w}
          </button>
        ))}
      </div>
      {slider('Now right, wrong before', better, setBetter, 'bg-green-600', 'better')}
      {slider('Now wrong, right before', worse, setWorse, 'bg-red-600', 'worse')}
      <div role="status" data-testid="better-or-luck" className="mt-4 rounded bg-fd-muted p-3">
        <p className="m-0">
          If both versions were equally good, a result this uneven would still come in <strong>{cases} of 100</strong> tries.
        </p>
        <p className="m-0 mt-1 font-medium">{verdict}</p>
      </div>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">
        Questions that both versions answer right, or both answer wrong, do not count here. They say nothing about the difference.
      </p>
    </figure>
  );
}
