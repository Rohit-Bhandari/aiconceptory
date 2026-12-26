'use client';

import { useState } from 'react';
import { PAGE, SEAT, click, type Situation, type Way } from '@/lib/clicktarget';

const button = 'rounded border border-fd-border px-2 py-0.5 text-xs hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';
const WAYS: { v: Way; name: string }[] = [
  { v: 'picture', name: 'Coordinates from a picture' },
  { v: 'names', name: 'Name of the element' },
];
const SITUATIONS: { v: Situation; name: string }[] = [
  { v: 'calm', name: 'Nothing changes' },
  { v: 'banner', name: 'A banner appears' },
  { v: 'shrunk', name: 'The picture was shrunk' },
  { v: 'map', name: 'Choose a seat on the map' },
];

function Choice<T extends string>({ label, options, value, set }: { label: string; options: { v: T; name: string }[]; value: T; set: (v: T) => void }) {
  return (
    <div className="mt-2 flex flex-wrap items-center gap-1" role="group" aria-label={label}>
      <span className="mr-1 text-xs text-fd-muted-foreground">{label}:</span>
      {options.map((o) => (
        <button key={o.v} type="button" className={button} aria-pressed={o.v === value} onClick={() => set(o.v)}>
          {o.name}
        </button>
      ))}
    </div>
  );
}

export function ClickTarget() {
  const [way, setWay] = useState<Way>('picture');
  const [situation, setSituation] = useState<Situation>('calm');
  const { wanted, hit, at, now } = click(way, situation);
  const right = hit === wanted;
  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0 font-medium">What does the agent really click?</p>
      <Choice label="It aims by" options={WAYS} value={way} set={setWay} />
      <Choice label="While it thinks" options={SITUATIONS} value={situation} set={setSituation} />
      <svg viewBox={`0 0 ${PAGE.w} ${PAGE.h}`} className="mt-4 w-full max-w-md rounded border border-fd-border" role="img" aria-label={`A page with buttons. The click hits: ${hit}`}>
        {now.map((b) => (
          <g key={b.name}>
            <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={b === SEAT ? 3 : 6} className={b.name === hit ? 'fill-fd-foreground/20 stroke-fd-foreground' : 'fill-transparent stroke-fd-muted-foreground'} strokeDasharray={b === SEAT ? '3 2' : undefined} />
            <text x={b.x + b.w / 2} y={b.y + b.h / 2 + 4} textAnchor="middle" className="fill-fd-foreground" fontSize={b === SEAT ? 10 : 12}>
              {b === SEAT ? '14C' : b.name}
            </text>
          </g>
        ))}
        {at && (
          <g className={right ? 'stroke-green-600 dark:stroke-green-400' : 'stroke-red-600 dark:stroke-red-400'} strokeWidth={2.5} fill="none">
            <circle cx={at.x} cy={at.y} r={8} />
            <path d={`M${at.x - 13} ${at.y}h26M${at.x} ${at.y - 13}v26`} />
          </g>
        )}
      </svg>
      <div role="status" data-testid="click-target" className={`mt-3 rounded border-l-4 bg-fd-muted p-3 font-medium ${right ? 'border-green-600 dark:border-green-400' : 'border-red-600 dark:border-red-400'}`}>
        It wants &quot;{wanted}&quot;. {hit === 'not found' ? 'It does not find it: the map is painted, and has no names.' : right ? 'It hits it.' : `It hits "${hit}".`}
      </div>
    </figure>
  );
}
