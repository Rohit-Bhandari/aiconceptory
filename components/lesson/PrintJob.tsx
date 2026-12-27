'use client';

import { useState } from 'react';
import { EMPTY, act, allowed, isFinal, type Action, type State } from '@/lib/printjob';

const button = 'rounded border border-fd-border px-2 py-0.5 text-xs hover:bg-fd-accent disabled:opacity-40 disabled:hover:bg-transparent';
const PUBLISHER: [Action, string][] = [
  ['order', 'New order'],
  ['message', 'Send a message'],
  ['cancel', 'Cancel'],
];
const PRINTER: [Action, string][] = [
  ['start', 'Start'],
  ['ask', 'Ask back'],
  ['finish', 'Deliver'],
  ['reject', 'Refuse'],
  ['fail', 'Break down'],
];
const COLOR: Record<State, string> = {
  submitted: '#64748b',
  working: '#2563eb',
  'input-required': '#d97706',
  completed: '#15803d',
  canceled: '#64748b',
  rejected: '#dc2626',
  failed: '#dc2626',
};

export function PrintJob() {
  const [desk, setDesk] = useState(EMPTY);
  const row = (label: string, actions: [Action, string][]) => (
    <div className="mt-2 flex flex-wrap items-center gap-1" role="group" aria-label={label}>
      <span className="w-full text-xs text-fd-muted-foreground sm:w-20">{label}</span>
      {actions.map(([a, name]) => (
        <button key={a} type="button" className={button} disabled={!allowed(desk, a)} onClick={() => setDesk(act(desk, a))}>
          {name}
        </button>
      ))}
    </div>
  );

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0 font-medium">Play both sides of an order</p>
      {row('Publisher', PUBLISHER)}
      {row('Printer', PRINTER)}
      <div data-testid="tasks" className="mt-4 flex flex-wrap gap-2" aria-label="Tasks">
        {desk.tasks.length === 0 && <span className="text-fd-muted-foreground">No task yet. Begin with “New order”.</span>}
        {desk.tasks.map((s, i) => (
          <span key={i} className="rounded border border-fd-border px-2 py-1" style={{ borderLeft: `4px solid ${COLOR[s]}` }}>
            Task {i + 1}: <strong>{s}</strong>
            {isFinal(s) ? ' (closed)' : ''}
          </span>
        ))}
      </div>
      {desk.log.length > 0 && (
        <ol aria-label="Messages" aria-live="polite" className="m-0 mt-3 max-h-56 list-none space-y-1 overflow-y-auto p-0">
          {desk.log.map((l, i) => (
            <li key={i} className={`m-0 ${l.who === 'printer' ? 'pl-6' : ''}`} style={l.error ? { color: '#dc2626' } : undefined}>
              <strong>{l.who === 'printer' ? 'Printer' : 'Publisher'}:</strong> {l.text}
            </li>
          ))}
        </ol>
      )}
      <p className="m-0 mt-3 text-xs text-fd-muted-foreground">
        All tasks belong to one conversation (one contextId).{' '}
        <button type="button" className="underline" onClick={() => setDesk(EMPTY)}>
          Begin again
        </button>
      </p>
    </figure>
  );
}
