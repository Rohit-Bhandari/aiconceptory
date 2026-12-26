'use client';

import { useState } from 'react';
import { emails, play, type Place, type Trouble } from '@/lib/askfirst';

const button = 'rounded border border-fd-border px-2 py-0.5 text-xs hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';
const PLACES: { v: Place; name: string }[] = [
  { v: 'before', name: 'Before the question' },
  { v: 'after', name: 'After the question' },
  { v: 'key', name: 'After it, with a fixed number' },
];
const TROUBLES: { v: Trouble; name: string }[] = [
  { v: 'none', name: 'Jonas says yes' },
  { v: 'no', name: 'He says no' },
  { v: 'twice', name: 'He clicks twice' },
  { v: 'crash', name: 'Crash after sending' },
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

export function AskFirst() {
  const [place, setPlace] = useState<Place>('before');
  const [trouble, setTrouble] = useState<Trouble>('none');
  const log = play(place, trouble);
  const n = emails(log);
  const right = trouble === 'no' ? 0 : 1;
  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0 font-medium">How many emails does the customer get?</p>
      <Choice label="The email is sent" options={PLACES} value={place} set={setPlace} />
      <Choice label="What happens" options={TROUBLES} value={trouble} set={setTrouble} />
      <ol className="m-0 mt-4 list-none space-y-1 p-0">
        {log.map((e, i) => (
          <li key={i} className={`m-0 rounded border px-3 py-1.5 text-xs ${e.sent ? 'border-fd-foreground font-semibold' : 'border-fd-border text-fd-muted-foreground'}`}>
            {e.text}
          </li>
        ))}
      </ol>
      <div role="status" data-testid="ask-first" className={`mt-3 rounded border-l-4 bg-fd-muted p-3 font-medium ${n === right ? 'border-green-600 dark:border-green-400' : 'border-red-600 dark:border-red-400'}`}>
        {n === 1 ? '1 email' : `${n} emails`}. {n === right ? 'This is right.' : `Right would be ${right === 0 ? 'none' : 'one'}.`}
      </div>
    </figure>
  );
}
