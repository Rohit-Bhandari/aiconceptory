'use client';

import { useState } from 'react';
import { secondLook, type Mode } from '@/lib/secondlook';

const button = 'rounded border border-fd-border px-2 py-0.5 text-xs hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';
const STARTS = [
  { right: 17, name: 'Weak start: 17 right' },
  { right: 60, name: 'Middle: 60 right' },
  { right: 95, name: 'Strong start: 95 right' },
];
const MODES: { id: Mode; name: string }[] = [
  { id: 'always', name: '“Check your answer again”' },
  { id: 'test', name: 'Only if a test fails' },
];

export function SecondLook() {
  const [right, setRight] = useState(17);
  const [repair, setRepair] = useState(35);
  const [harm, setHarm] = useState(19);
  const [mode, setMode] = useState<Mode>('always');
  const { repaired, broken, after } = secondLook(right, repair, harm, mode);
  const change = after - right;
  const kind = (i: number) => (i < right - broken ? 'kept' : i < right ? 'broken' : i < right + repaired ? 'repaired' : 'wrong');
  const look = {
    kept: 'bg-fd-foreground/70',
    broken: 'border-2 border-red-600 dark:border-red-400',
    repaired: 'bg-emerald-600 dark:bg-emerald-400',
    wrong: 'border border-fd-border',
  };

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0 font-medium">100 answers get a second look. Is it worth it?</p>
      <div className="mt-2 flex flex-wrap gap-1" role="group" aria-label="First answers">
        {STARTS.map((s) => (
          <button key={s.right} type="button" className={button} aria-pressed={s.right === right} onClick={() => setRight(s.right)}>
            {s.name}
          </button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-1" role="group" aria-label="Kind of second look">
        {MODES.map((m) => (
          <button key={m.id} type="button" className={button} aria-pressed={m.id === mode} onClick={() => setMode(m.id)}>
            {m.name}
          </button>
        ))}
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <label className="block">
          Wrong answers that it repairs: <strong>{repair}%</strong>
          <input type="range" min={0} max={100} value={repair} onChange={(e) => setRepair(+e.target.value)} className="block w-full" />
        </label>
        <label className={`block ${mode === 'test' ? 'opacity-50' : ''}`}>
          Right answers that it breaks: <strong>{mode === 'test' ? 0 : harm}%</strong>
          <input type="range" min={0} max={100} value={harm} disabled={mode === 'test'} onChange={(e) => setHarm(+e.target.value)} className="block w-full" />
        </label>
      </div>
      <div className="mt-3 grid max-w-xs gap-1" style={{ gridTemplateColumns: 'repeat(20, minmax(0, 1fr))' }} aria-hidden>
        {Array.from({ length: 100 }, (_, i) => (
          <span key={i} className={`aspect-square rounded-sm ${look[kind(i)]}`} />
        ))}
      </div>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">
        Grey: stayed right. Green: repaired. Red frame: was right, now wrong. Empty: stayed wrong.
      </p>
      <div role="status" data-testid="second-look" className="mt-3 rounded bg-fd-muted p-3 font-medium">
        {right} right before, {after} right after ({repaired} repaired, {broken} broken).{' '}
        {change > 0 ? 'Worth it.' : change < 0 ? 'It made things worse.' : 'Nothing gained.'}
      </div>
    </figure>
  );
}
