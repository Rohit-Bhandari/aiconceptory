'use client';

import { useState } from 'react';
import { answer, DOCS, type Mode, PEOPLE, type Person, type Place } from '@/lib/whoreads';

function Pick<T extends string>({ title, options, value, onChange }: { title: string; options: [T, string][]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="mt-3 first:mt-0">
      <p className="m-0 font-medium">{title}</p>
      <div className="mt-1.5 flex flex-wrap gap-1.5" role="group" aria-label={title}>
        {options.map(([k, label]) => (
          <button key={k} type="button" aria-pressed={value === k} onClick={() => onChange(k)} className={`rounded border px-2 py-1 text-left ${value === k ? 'border-fd-primary font-medium' : 'border-fd-border'}`}>
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
const first = (p: Person) => PEOPLE[p].split(',')[0];
const text = (names: string[]) => DOCS.filter((d) => names.includes(d.name));

export function WhoReadsAlong() {
  const [asker, setAsker] = useState<Person>('A');
  const [place, setPlace] = useState<Place>('everybody');
  const [mode, setMode] = useState<Mode>('asker');
  const r = answer(asker, place, mode);
  const all = answer(asker, 'private', 'asker').seen.length;
  const got = r.seen.length + r.private.length;
  const victims = [...new Set(r.leaks.map(([p]) => p))].sort();
  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0 mb-3 rounded border border-fd-border p-2">Question: <strong>&ldquo;What is wrong with the &lsquo;M&ouml;we&rsquo;?&rdquo;</strong></p>
      <Pick title="Who asks?" options={(['A', 'B', 'C'] as const).map((p) => [p, PEOPLE[p]])} value={asker} onChange={setAsker} />
      <Pick title="Where?" options={[['private', 'Privately'], ['team', 'Channel: workshop'], ['everybody', 'Channel: everybody']]} value={place} onChange={setPlace} />
      <Pick title="Whose rights count?" options={[['asker', 'Those of the person asking'], ['all', 'Those of everybody who reads along'], ['split', 'Everybody in the channel, the rest privately']]} value={mode} onChange={setMode} />
      <div className="mt-4 rounded border border-fd-border p-2">
        <p className="m-0 text-xs text-fd-muted-foreground">Answer, read by {r.readers.map(first).join(', ')}</p>
        {text(r.seen).map((d) => <p key={d.name} className="m-0 mt-1">{d.text}</p>)}
      </div>
      {r.private.length > 0 && (
        <div className="mt-2 rounded border border-dashed border-fd-border p-2">
          <p className="m-0 text-xs text-fd-muted-foreground">Separate message, only to {first(asker)}</p>
          {text(r.private).map((d) => <p key={d.name} className="m-0 mt-1">{d.text}</p>)}
        </div>
      )}
      <dl className="m-0 mt-3 grid grid-cols-2 gap-2">
        <div className="rounded border border-fd-border p-2">
          <dt className="text-xs text-fd-muted-foreground">{first(asker)} learns</dt>
          <dd className="m-0 font-medium tabular-nums">{got} of {all} things</dd>
        </div>
        <div className="rounded border border-fd-border p-2">
          <dt className="text-xs text-fd-muted-foreground">learn something forbidden</dt>
          <dd className="m-0 font-medium">{victims.length ? victims.map(first).join(', ') : 'nobody'}</dd>
        </div>
      </dl>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        <strong>{r.leaks.length ? 'A leak, although every check was passed.' : got < all ? 'Safe, but thin.' : 'Safe and complete.'}</strong>{' '}
        {r.leaks.length ? `${first(asker)} may know all of this. The others may not.` : got < all ? `${first(asker)} gets less than ${first(asker)} is entitled to.` : r.private.length ? 'Two answers, two sets of rights.' : 'Here, everybody who reads along may know everything that is said.'}
      </p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">Invented. There is also a fourth document, the sick note of the captain. Only the personnel department may read it, so it never appears here.</p>
    </figure>
  );
}
