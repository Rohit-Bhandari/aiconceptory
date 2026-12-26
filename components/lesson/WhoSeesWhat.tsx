'use client';

import { useState } from 'react';
import raw from '@/lib/data/who-sees-what.json';
import { groupsOf, run, type Doc, type State, type Way } from '@/lib/who-sees-what';

const { question, docs, memberOf } = raw as { question: string; docs: Doc[]; memberOf: Record<string, string[]> };
const PEOPLE = [
  { id: 'Ana', job: 'works at the Norwick plant' },
  { id: 'Ben', job: 'works in finance' },
  { id: 'Carla', job: 'member of the board' },
  { id: 'Dev', job: 'works at another plant' },
];
const WAYS: { id: Way; name: string }[] = [
  { id: 'none', name: 'No check' },
  { id: 'after', name: 'Check afterwards' },
  { id: 'before', name: 'Check before' },
];
const button = 'rounded border border-fd-border px-2 py-0.5 hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';

function look(state: State, allowed: boolean) {
  if (state === 'sent') return allowed ? { color: '#15803d', label: 'goes to the model' } : { color: '#dc2626', label: 'LEAK: goes to the model' };
  if (state === 'removed') return { color: '#d97706', label: 'found, then removed' };
  if (state === 'hidden') return { color: 'transparent', label: 'not part of the search' };
  return { color: 'transparent', label: allowed ? 'allowed, but too far down' : 'too far down' };
}

export function WhoSeesWhat() {
  const [person, setPerson] = useState('Ana');
  const [way, setWay] = useState<Way>('none');
  const groups = groupsOf(person, memberOf);
  const rows = run(docs, groups, way);
  const sent = rows.filter((r) => r.state === 'sent');
  const leaks = sent.filter((r) => !r.allowed).length;
  const permitted = rows.filter((r) => r.allowed).length;

  let verdict = `${sent.length} permitted texts reach the model.`;
  if (leaks) verdict = `Leak: ${leaks} of the ${sent.length} texts for the model are forbidden for ${person}.`;
  else if (sent.length === 0) verdict = `Nothing is left. The assistant says, “I found nothing”, although ${person} may read ${permitted} of these texts.`;
  else if (sent.length < 3) verdict = `Only ${sent.length} of 3 places ${sent.length === 1 ? 'is' : 'are'} used, although ${person} may read ${permitted} of these texts.`;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0">
        Question: <strong>“{question}”</strong>
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-1" role="group" aria-label="Who asks?">
        <span className="w-full text-fd-muted-foreground sm:w-24">Who asks?</span>
        {PEOPLE.map((p) => (
          <button key={p.id} type="button" className={button} aria-pressed={p.id === person} onClick={() => setPerson(p.id)}>
            {p.id}
          </button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1" role="group" aria-label="When are the rights checked?">
        <span className="w-full text-fd-muted-foreground sm:w-24">Rights</span>
        {WAYS.map((w) => (
          <button key={w.id} type="button" className={button} aria-pressed={w.id === way} onClick={() => setWay(w.id)}>
            {w.name}
          </button>
        ))}
      </div>
      <p className="m-0 mt-3 text-xs text-fd-muted-foreground">
        {person} {PEOPLE.find((p) => p.id === person)!.job}. Groups: {[...groups].join(', ')}.
      </p>
      <p role="status" data-testid="who-sees-what" className="m-0 mt-1 font-medium">
        {verdict}
      </p>
      <ol className="m-0 mt-3 list-none space-y-1.5 p-0" aria-label="Documents, most similar first">
        {rows.map(({ doc, allowed, state }) => {
          const { color, label } = look(state, allowed);
          const quiet = state === 'hidden' || state === 'missed';
          return (
            <li key={doc.id} className={`m-0 rounded border border-fd-border p-2 ${quiet ? 'opacity-60' : ''}`} style={{ borderLeft: `4px solid ${color}` }}>
              <p className={`m-0 ${state === 'removed' ? 'line-through' : ''}`}>{doc.text}</p>
              <p className="m-0 mt-0.5 text-xs text-fd-muted-foreground">
                <span className="tabular-nums">{doc.similarity.toFixed(2)}</span> · may be read by: {doc.groups.join(', ')} · <strong style={state === 'sent' ? { color } : undefined}>{label}</strong>
              </p>
            </li>
          );
        })}
      </ol>
      <p className="m-0 mt-3 text-xs text-fd-muted-foreground">A made-up company. The similarities are real (bge-small). The 3 best texts go to the model.</p>
    </figure>
  );
}
