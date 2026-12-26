'use client';

import { useState } from 'react';
import { friday, judge, update, type Change, type Label, type Way } from '@/lib/index-sync';

const CHANGES: { id: Change; name: string }[] = [
  { id: 'edit', name: 'The day ticket now costs 8.20' },
  { id: 'delete', name: 'jobs.md was deleted' },
  { id: 'rename', name: 'dogs.md is now called animals.md' },
  { id: 'add', name: 'night.md is new' },
];
const WAYS: { id: Way; name: string }[] = [
  { id: 'new', name: 'Only add new files' },
  { id: 'prints', name: 'Compare fingerprints' },
  { id: 'rebuild', name: 'Build everything again' },
];
const LOOK: Record<Label, { color: string; name: string }> = {
  right: { color: '#15803d', name: '' },
  old: { color: '#dc2626', name: 'out of date' },
  deleted: { color: '#dc2626', name: 'was deleted' },
  double: { color: '#d97706', name: 'double' },
};
const button = 'rounded border border-fd-border px-2 py-0.5 hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';

export function IndexSync() {
  const [changes, setChanges] = useState<Set<Change>>(new Set(['edit', 'delete', 'rename', 'add']));
  const [way, setWay] = useState<Way>('new');
  const source = friday(changes);
  const { index, vectors } = update(source, way);
  const pieces = judge(index, source);
  const wrong = pieces.filter((p) => p.label !== 'right').length;
  const toggle = (id: Change) => {
    const next = new Set(changes);
    if (!next.delete(id)) next.add(id);
    setChanges(next);
  };

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <fieldset className="m-0 border-0 p-0">
        <legend className="mb-1 p-0 font-medium">What happened since Monday?</legend>
        {CHANGES.map((c) => (
          <label key={c.id} className="flex items-start gap-2 py-0.5">
            <input type="checkbox" checked={changes.has(c.id)} onChange={() => toggle(c.id)} className="mt-1 accent-fd-primary" />
            <span>{c.name}</span>
          </label>
        ))}
      </fieldset>
      <p className="m-0 mt-3 font-medium">How is the index updated?</p>
      <div className="mt-1 flex flex-wrap gap-1" role="group" aria-label="How is the index updated?">
        {WAYS.map((w) => (
          <button key={w.id} type="button" className={button} aria-pressed={w.id === way} onClick={() => setWay(w.id)}>
            {w.name}
          </button>
        ))}
      </div>
      <p role="status" data-testid="index-sync" className="m-0 mt-3">
        <strong>{wrong === 0 ? 'The index is right.' : `${wrong} wrong ${wrong === 1 ? 'piece' : 'pieces'} in the index.`}</strong> New vectors made: <strong className="tabular-nums">{vectors}</strong>.
      </p>
      <ul className="m-0 mt-2 grid list-none gap-1 p-0 sm:grid-cols-2" aria-label="Pieces in the index">
        {pieces.map((p) => (
          <li key={p.name + p.text} className="m-0 rounded border border-fd-border px-2 py-1" style={{ borderLeft: `4px solid ${LOOK[p.label].color}` }}>
            {p.text}
            <span className="block text-xs text-fd-muted-foreground">
              {p.name}
              {LOOK[p.label].name && <strong style={{ color: LOOK[p.label].color }}> · {LOOK[p.label].name}</strong>}
            </span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
