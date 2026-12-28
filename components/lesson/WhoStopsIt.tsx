'use client';

import { useState } from 'react';
import { whoStopsIt, type Outcome, type Part, type Trouble } from '@/lib/whostopsit';

const TROUBLES: { id: Trouble; label: string; without: string; soft?: string; caught?: string }[] = [
  { id: 'down', label: 'The model server is down for an hour', without: 'For an hour, every message ends in an error.', soft: 'The keyword rules answer. A bit worse, but nobody is lost.' },
  { id: 'slow', label: 'Suddenly the model needs 40 seconds', without: 'People wait, press "send" again, and make it even slower.', soft: 'After 20 seconds the backup answers. After three times, the slow one gets a rest.' },
  { id: 'loop', label: 'A new script asks the same thing all night', without: 'In the morning, there is a bill.', soft: 'At the daily limit it is over. Until midnight, the people get a call back.' },
  { id: 'typo', label: '"smal-model" in the settings', without: 'Without a gateway, there is no such file.', caught: 'The gateway does not even start, and says which name it does not know.' },
  { id: 'prompt', label: 'Somebody shortens the prompt by one line', without: 'From now on, beekeepers drive to wasps\' nests.', caught: 'The exam is red, and names the questions that broke.' },
  { id: 'swap', label: 'A cheaper model is entered', without: 'Some answers are worse. Nobody can say which.', caught: 'The exam shows group by group what the saving costs.' },
  { id: 'hornet', label: 'A new kind of hornet arrives in the country', without: 'The model calls it something else. Everything is green.' },
];
const PARTS: { id: Part; label: string }[] = [
  { id: 'gateway', label: 'Gateway' },
  { id: 'exam', label: 'Exam before each change' },
  { id: 'traces', label: 'Traces' },
];
const TITLE: Record<Outcome, string> = { prevented: 'It never goes live.', softened: 'It is cushioned.', hits: 'It hits people.' };

export function WhoStopsIt() {
  const [trouble, setTrouble] = useState<Trouble>('down');
  const [parts, setParts] = useState<Part[]>([]);
  const t = TROUBLES.find((x) => x.id === trouble)!;
  const r = whoStopsIt(trouble, parts);
  const text = r.outcome === 'prevented' && r.by ? t.caught : r.outcome === 'softened' ? t.soft : t.without;
  const title = trouble === 'typo' && !r.by ? 'It cannot happen.' : TITLE[r.outcome];

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <fieldset className="m-0 border-0 p-0">
        <legend className="font-medium">What goes wrong?</legend>
        <div className="mt-1 space-y-1 text-xs">
          {TROUBLES.map((x) => (
            <label key={x.id} className="flex items-start gap-2">
              <input type="radio" name="trouble" className="mt-0.5" checked={trouble === x.id} onChange={() => setTrouble(x.id)} />
              {x.label}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="m-0 mt-3 border-0 p-0">
        <legend className="font-medium">What have you built in?</legend>
        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs">
          {PARTS.map((p) => (
            <label key={p.id} className="flex items-start gap-2">
              <input type="checkbox" className="mt-0.5" checked={parts.includes(p.id)} onChange={(e) => setParts(e.target.checked ? [...parts, p.id] : parts.filter((q) => q !== p.id))} />
              {p.label}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mt-4 flex gap-1" aria-hidden="true">
        {(['prevented', 'softened', 'hits'] as Outcome[]).map((o) => (
          <div key={o} className={`h-2 flex-1 rounded ${o === r.outcome ? (o === 'hits' ? 'bg-fd-primary' : 'bg-fd-foreground/70') : 'bg-fd-border'}`} />
        ))}
      </div>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        <strong>{title}</strong> {text}
        {r.minutes !== null && (r.minutes === 5 ? ' You see the cause in a trace, after about 5 minutes.' : ' You look for the cause for hours.')}
      </p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">Simplified. The times are estimates, the behaviour is that of the project.</p>
    </figure>
  );
}
