'use client';

import { useState } from 'react';
import { play, type Proto, type Step } from '@/lib/whichcopy';

const button = 'rounded border border-fd-border px-2 py-0.5 text-xs hover:bg-fd-accent aria-pressed:bg-fd-primary aria-pressed:text-fd-primary-foreground';

export function WhichCopy() {
  const [proto, setProto] = useState<Proto>('old');
  const [sticky, setSticky] = useState(false);
  const [steps, setSteps] = useState<Step[]>(['c', 'c', 'c']);
  const rows = play(proto, sticky, steps);
  const calls = rows.filter((r) => r.step === 'c');
  const add = (s: Step) => setSteps([...steps, s].slice(-10));

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0 font-medium">Which copy answers?</p>
      <div className="mt-2 flex flex-wrap gap-1" role="group" aria-label="Version of MCP">
        <button type="button" className={button} aria-pressed={proto === 'old'} onClick={() => setProto('old')}>
          Old version (with a session)
        </button>
        <button type="button" className={button} aria-pressed={proto === 'new'} onClick={() => setProto('new')}>
          New version (2026-07-28)
        </button>
      </div>
      <label className={`mt-3 flex items-center gap-2 text-xs ${proto === 'new' ? 'opacity-40' : ''}`}>
        <input type="checkbox" checked={sticky} disabled={proto === 'new'} onChange={(e) => setSticky(e.target.checked)} />
        The distributor always sends this client to the same copy
      </label>
      <div className="mt-3 flex flex-wrap gap-1" role="group" aria-label="What happens">
        <button type="button" className={button} onClick={() => add('c')}>
          Call a tool
        </button>
        <button type="button" className={button} onClick={() => add('A')}>
          Restart copy A
        </button>
        <button type="button" className={button} onClick={() => add('B')}>
          Restart copy B
        </button>
        <button type="button" className={button} onClick={() => setSteps([])}>
          Begin again
        </button>
      </div>
      <ol aria-label="Requests" className="m-0 mt-3 list-none space-y-1 p-0">
        {proto === 'old' && <li className="m-0 text-fd-muted-foreground">Greeting → copy A. It remembers the client.</li>}
        {rows.map((r, i) => (
          <li key={i} className="m-0">
            {r.step === 'c' ? (
              <>
                Call → copy {r.copy}:{' '}
                <strong style={{ color: r.ok ? '#15803d' : '#dc2626' }}>{r.ok ? '200, Tuesday 10:00' : '404, session not found'}</strong>
              </>
            ) : (
              <span className="text-fd-muted-foreground">Copy {r.step} is restarted. Its memory is empty.</span>
            )}
          </li>
        ))}
      </ol>
      <p data-testid="score" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        {calls.length === 0 ? 'No calls yet.' : `${calls.filter((c) => c.ok).length} of ${calls.length} calls got an answer.`}
      </p>
    </figure>
  );
}
