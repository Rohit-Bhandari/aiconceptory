'use client';

import { useState } from 'react';
import { result, starts, type Build, type Event, type Line } from '@/lib/whatrunsagain';

const BUILDS: [Build, string][] = [
  ['raw', 'Raw'],
  ['one', 'LangGraph, all in one step'],
  ['steps', 'LangGraph, separate steps'],
];
const EVENTS: [Event, string][] = [
  ['none', 'Nothing'],
  ['crash', 'Crash after booking'],
  ['twice', 'Two people press yes'],
];
const CODE: Record<Build, string> = {
  raw: 'send_message()   # then save\nif no answer: end the program\nbook()           # then save',
  one: 'def request(state):\n    send_message()\n    answer = interrupt("Yes?")\n    book()',
  steps: 'def message(state): send_message()\ndef ask(state):     interrupt("Yes?")\ndef finish(state):  book()',
};
const TEXT: Record<Line, string> = { mail: 'message sent', wait: 'waiting', book: 'asks to book' };
const button = 'rounded border border-fd-border px-2 py-0.5 text-xs hover:bg-fd-accent aria-pressed:bg-fd-primary aria-pressed:text-fd-primary-foreground';

export function WhatRunsAgain() {
  const [build, setBuild] = useState<Build>('one');
  const [event, setEvent] = useState<Event>('none');
  const [key, setKey] = useState(false);
  const runs = starts(build, event);
  const { messages, bookings } = result(build, event, key);
  const heading = (i: number) =>
    i === 0 ? 'First start' : i === 1 ? 'After the “yes”' : event === 'crash' ? 'After the crash' : 'The second “yes”, at the same moment';
  const choose = <T extends string>(label: string, options: [T, string][], now: T, set: (v: T) => void) => (
    <div className="mt-2 flex flex-wrap items-center gap-1" role="group" aria-label={label}>
      <span className="w-full text-xs text-fd-muted-foreground sm:w-28">{label}</span>
      {options.map(([v, name]) => (
        <button key={v} type="button" className={button} aria-pressed={now === v} onClick={() => set(v)}>
          {name}
        </button>
      ))}
    </div>
  );

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0 font-medium">What runs again?</p>
      {choose('How it is built', BUILDS, build, setBuild)}
      {choose('What happens', EVENTS, event, setEvent)}
      <label className="mt-3 flex items-center gap-2 text-xs">
        <input type="checkbox" checked={key} onChange={(e) => setKey(e.target.checked)} />
        The booking has a key
      </label>
      <pre className="m-0 mt-3 overflow-x-auto rounded bg-fd-muted p-2 text-xs">{CODE[build]}</pre>
      <ol className="m-0 mt-3 list-none space-y-1 p-0" aria-label="Starts of the program">
        {runs.map((lines, i) => (
          <li key={i} className="m-0">
            <span className="text-fd-muted-foreground">{heading(i)}:</span>{' '}
            {lines.map((l, j) => {
              const again = runs.slice(0, i).some((r) => r.includes(l));
              return (
                <span key={l}>
                  {j > 0 && ', '}
                  <span style={again ? { color: '#dc2626', fontWeight: 600 } : undefined}>
                    {TEXT[l]}
                    {again ? ' again' : ''}
                  </span>
                </span>
              );
            })}
          </li>
        ))}
      </ol>
      <p data-testid="outcome" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        The town hall got <strong>{messages}</strong> {messages === 1 ? 'message' : 'messages'}. The hall was booked{' '}
        <strong style={bookings > 1 ? { color: '#dc2626' } : undefined}>{bookings === 1 ? 'once' : 'twice'}</strong>.
      </p>
    </figure>
  );
}
