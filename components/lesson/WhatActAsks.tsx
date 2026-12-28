'use client';

import { useState } from 'react';
import { whatActAsks, type Level, type Origin, type System } from '@/lib/whatactasks';

const RANK = 'Later, managers also use it to rank applicants';
const SYSTEMS: { id: System; label: string; twist: string }[] = [
  { id: 'chat', label: 'A chat assistant for guests', twist: RANK },
  { id: 'adverts', label: 'Makes pictures and texts for adverts', twist: RANK },
  { id: 'applicants', label: 'Sorts applications for student jobs by suitability', twist: 'It only copies names and dates into a table and judges nobody' },
  { id: 'smile', label: 'A camera estimates the mood of the staff', twist: 'All the staff have agreed' },
  { id: 'popcorn', label: 'Predicts how much popcorn is needed', twist: RANK },
];
const ORIGINS: { id: Origin; label: string }[] = [
  { id: 'bought', label: 'Bought, and used as it is' },
  { id: 'built', label: 'Built by us, on top of a provider\'s model' },
];
const LEVELS: { id: Level; label: string }[] = [
  { id: 'forbidden', label: 'Forbidden' },
  { id: 'high', label: 'High risk' },
  { id: 'transparency', label: 'Be open about it' },
  { id: 'minimal', label: 'No special duty' },
];

function duties(system: System, level: Level, provider: boolean): string[] {
  if (level === 'forbidden') return ['Do not use it. Reading emotions at work is only allowed for medical or safety reasons.'];
  if (level === 'high')
    return [
      ...(provider ? ['As provider: manage risks, documents, tests, oversight, conformity assessment, registration.'] : []),
      'As deployer: follow the instructions, trained people who may overrule it, keep the logs for at least 6 months.',
      'Tell staff representatives beforehand, and applicants that it is used.',
    ];
  if (level === 'transparency')
    return system === 'chat'
      ? [provider ? 'Build it so that it says it is an AI, at the latest at the first contact.' : 'The provider must build it so that it says it is an AI. Check that this can be seen on your page.']
      : [
          ...(provider ? ['Mark what it makes so that machines can recognise it.'] : []),
          'Say so openly if a picture looks like a real person, place or event, but is not.',
        ];
  return system === 'applicants'
    ? ['Write down why it is not high risk, and look again if it starts to judge people.']
    : ['Nothing beyond the general rules. Teach the people who use it.'];
}

export function WhatActAsks() {
  const [system, setSystem] = useState<System>('chat');
  const [origin, setOrigin] = useState<Origin>('bought');
  const [twist, setTwist] = useState(false);
  const chosen = SYSTEMS.find((s) => s.id === system)!;
  const a = whatActAsks(system, origin, twist);
  const provider = a.roles.includes('provider');

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <fieldset className="m-0 border-0 p-0">
        <legend className="font-medium">What does the cinema use?</legend>
        <div className="mt-1 space-y-1 text-xs">
          {SYSTEMS.map((s) => (
            <label key={s.id} className="flex items-start gap-2">
              <input type="radio" name="system" className="mt-0.5" checked={system === s.id} onChange={() => { setSystem(s.id); setTwist(false); }} />
              {s.label}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="m-0 mt-3 border-0 p-0">
        <legend className="font-medium">Where does it come from?</legend>
        <div className="mt-1 space-y-1 text-xs">
          {ORIGINS.map((o) => (
            <label key={o.id} className="flex items-start gap-2">
              <input type="radio" name="origin" className="mt-0.5" checked={origin === o.id} onChange={() => setOrigin(o.id)} />
              {o.label}
            </label>
          ))}
          <label className="flex items-start gap-2 pt-1">
            <input type="checkbox" className="mt-0.5" checked={twist} onChange={(e) => setTwist(e.target.checked)} />
            {chosen.twist}
          </label>
        </div>
      </fieldset>
      <ol className="m-0 mt-4 grid list-none grid-cols-2 gap-1 p-0 text-center text-xs sm:grid-cols-4">
        {LEVELS.map((l) => (
          <li key={l.id} aria-current={l.id === a.level} className={`rounded border px-2 py-1.5 ${l.id === a.level ? 'border-fd-primary bg-fd-primary/15 font-medium' : 'border-fd-border text-fd-muted-foreground'}`}>{l.label}</li>
        ))}
      </ol>
      <div data-testid="verdict" aria-live="polite" className="mt-3 rounded border border-fd-border p-2">
        <p className="m-0">
          <strong>{LEVELS.find((l) => l.id === a.level)!.label}.</strong> You are {a.roles.join(' and ')}.{a.since && ` Applies from ${a.since}.`}
        </p>
        <ul className="m-0 mt-1 list-disc space-y-1 pl-4 text-xs">
          {duties(system, a.level, provider).map((d) => <li key={d}>{d}</li>)}
        </ul>
        {a.million && <p className="m-0 mt-1 text-xs text-fd-muted-foreground">Fine at most: {a.million} million euros or {a.percent}% of yearly turnover, whichever is higher. For small and medium-sized companies, whichever is lower.</p>}
      </div>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">Strongly simplified, as of 28 December 2026, and not legal advice. As soon as personal data is involved, the GDPR applies in addition, in every row.</p>
    </figure>
  );
}
