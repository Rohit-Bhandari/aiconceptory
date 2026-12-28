'use client';

import { useState } from 'react';
import { bill, LEVERS, PARTS, saves, type Bill, type Lever, type Part } from '@/lib/leverstack';

const NAMES: Record<Lever, string> = {
  cache: 'Cache for the fixed beginning (both jobs)',
  batch: 'Batch at half price (only the night job)',
  cascade: 'Small model first, 25% move up (only the night job)',
  less: 'Think less: a third (both jobs)',
};
const LOOK: Record<Part, { label: string; opacity: number }> = {
  fixed: { label: 'read, always the same', opacity: 1 },
  fresh: { label: 'read, new', opacity: 0.65 },
  visible: { label: 'written, visible', opacity: 0.4 },
  thought: { label: 'written, only thought', opacity: 0.18 },
};
const START = bill(new Set()).total;
const euros = (n: number) => `${Math.round(n).toLocaleString('en-GB')} euros`;

function Bar({ label, parts, y }: { label: string; parts: Bill; y: number }) {
  let x = 0;
  const sum = PARTS.reduce((s, p) => s + parts[p], 0);
  return (
    <g>
      <text x={0} y={y} fontSize={9} className="fill-fd-foreground">{label}: {euros(sum)}</text>
      {PARTS.map((p) => {
        const w = (parts[p] / 9600) * 330;
        const at = x;
        x += w;
        return <rect key={p} x={at} y={y + 4} width={w} height={16} className="fill-fd-primary stroke-fd-card" strokeWidth={0.8} opacity={LOOK[p].opacity} />;
      })}
    </g>
  );
}

export function LeverStack() {
  const [on, setOn] = useState<ReadonlySet<Lever>>(new Set());
  const now = bill(on);
  const toggle = (l: Lever) => {
    const next = new Set(on);
    if (!next.delete(l)) next.add(l);
    setOn(next);
  };

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <fieldset className="m-0 border-0 p-0">
        <legend className="font-medium">Which levers do you pull?</legend>
        <ul className="m-0 mt-2 list-none space-y-2 p-0 text-xs">
          {LEVERS.map((l) => (
            <li key={l}>
              <label className="flex items-start gap-2">
                <input type="checkbox" className="mt-0.5" checked={on.has(l)} onChange={() => toggle(l)} />
                <span>
                  {NAMES[l]}
                  <span className="block tabular-nums text-fd-muted-foreground" data-testid={`saves-${l}`}>
                    {on.has(l) ? 'saves here' : 'would save now'}: {euros(saves(on, l))} (alone: {euros(saves(new Set(), l))})
                  </span>
                </span>
              </label>
            </li>
          ))}
        </ul>
      </fieldset>
      <svg viewBox="0 0 334 74" className="mt-4 w-full" role="img" aria-label={`Bill for the month: ${euros(now.total)}`}>
        <Bar label="By day, somebody is waiting" parts={now.day} y={10} />
        <Bar label="At night, nobody is waiting" parts={now.night} y={46} />
      </svg>
      <ul className="m-0 mt-1 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-xs text-fd-muted-foreground">
        {PARTS.map((p) => (
          <li key={p} className="flex items-center gap-1">
            <span aria-hidden className="inline-block size-2.5 bg-fd-primary" style={{ opacity: LOOK[p].opacity }} />
            {LOOK[p].label}
          </li>
        ))}
      </ul>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        <strong className="tabular-nums">{euros(now.total)} this month</strong>
        {on.size > 0 ? `, ${Math.round((1 - now.total / START) * 100)}% less than ${euros(START)}.` : '. No lever pulled yet.'}
      </p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">
        Invented bill, prices like those of December 2026. It shows money only. Whether the answers are still good, an exam has to tell you.
      </p>
    </figure>
  );
}
