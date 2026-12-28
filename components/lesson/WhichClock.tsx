'use client';

import { useState } from 'react';
import { read, REQUESTS, type Clock } from '@/lib/whichclock';

const CLOCKS: { id: Clock; label: string }[] = [
  { id: 'status', label: 'until “200 OK”' },
  { id: 'chunk', label: 'until the first piece from the model' },
  { id: 'word', label: 'until the first readable word in the app' },
];
const END = 11000;
const pct = (ms: number) => `${(100 * ms) / END}%`;
const s = (ms: number) => `${(ms / 1000).toFixed(1)} s`;

export function WhichClock() {
  const [id, setId] = useState('thinks');
  const [clock, setClock] = useState<Clock>('chunk');
  const r = REQUESTS.find((q) => q.id === id)!;
  const m = read(id, clock);

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <fieldset className="m-0 border-0 p-0">
        <legend className="font-medium">What happens?</legend>
        <div className="mt-2 space-y-1 text-xs">
          {REQUESTS.map((q) => (
            <label key={q.id} className="flex items-start gap-2">
              <input type="radio" name="request" className="mt-0.5" checked={id === q.id} onChange={() => setId(q.id)} />
              {q.label}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="m-0 mt-4 border-0 p-0">
        <legend className="font-medium">Your dashboard measures the time …</legend>
        <div className="mt-2 space-y-1 text-xs">
          {CLOCKS.map((c) => (
            <label key={c.id} className="flex items-start gap-2">
              <input type="radio" name="clock" className="mt-0.5" checked={clock === c.id} onChange={() => setClock(c.id)} />
              {c.label}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mt-4 space-y-2 text-xs" aria-hidden="true">
        <div>
          <div className="mb-1">Dashboard: {s(m.shows)}</div>
          <div className="h-3 rounded bg-fd-muted"><div className="h-3 rounded bg-fd-primary" style={{ width: pct(m.shows) }} /></div>
        </div>
        <div>
          <div className="mb-1">Person: empty screen (striped), then text</div>
          <div className="flex h-3 overflow-hidden rounded bg-fd-muted">
            <div style={{ width: pct(r.word), backgroundImage: 'repeating-linear-gradient(45deg, currentColor 0 1px, transparent 1px 5px)' }} />
            <div className="bg-fd-foreground/60" style={{ width: pct(Math.max(r.stop - r.word, 120)) }} />
          </div>
        </div>
      </div>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-4 rounded border border-fd-border p-2">
        <strong className="tabular-nums">The dashboard says {s(m.shows)}, the person waits {s(m.waits)}.</strong>{' '}
        {!m.complete
          ? 'And after a few words, the answer stops in the middle of a sentence. No clock of this kind notices it.'
          : m.hidden > 1000
            ? `${s(m.hidden)} of empty screen are missing from your numbers.`
            : 'That fits.'}
      </p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">Invented times.</p>
    </figure>
  );
}
