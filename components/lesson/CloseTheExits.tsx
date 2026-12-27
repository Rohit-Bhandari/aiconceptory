'use client';

import { useState } from 'react';
import { CONTROLS, EXITS, openExits, type Control } from '@/lib/exits';

export function CloseTheExits() {
  const [on, setOn] = useState<Set<Control>>(new Set());
  const open = openExits(on);
  const toggle = (c: Control) => {
    const next = new Set(on);
    if (!next.delete(c)) next.add(c);
    setOn(next);
  };

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0 font-medium">Six ways out. Can you close them all?</p>
      <div className="mt-2 space-y-1 text-xs">
        {(Object.keys(CONTROLS) as Control[]).map((c) => (
          <label key={c} className="flex items-start gap-2">
            <input type="checkbox" checked={on.has(c)} onChange={() => toggle(c)} />
            {CONTROLS[c]}
          </label>
        ))}
      </div>
      <ul className="m-0 mt-3 list-none space-y-1.5 p-0 text-xs">
        {EXITS.map((e) => {
          const isOpen = open.includes(e.id);
          return (
            <li key={e.id} data-testid={e.id} className="flex items-start justify-between gap-3 border-t border-fd-border pt-1.5">
              <span>{e.label}</span>
              <strong className="shrink-0 rounded bg-white px-1.5" style={{ color: isOpen ? '#b91c1c' : '#15803d' }}>
                {isOpen ? 'open' : 'closed'}
              </strong>
            </li>
          );
        })}
      </ul>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        {open.length === 0
          ? 'All closed. The price: once it has read foreign text, the agent cannot use your private files in this session.'
          : open.length === 1
            ? 'One way out is still open. One is enough.'
            : `${open.length} ways out are still open. One is enough.`}
      </p>
    </figure>
  );
}
