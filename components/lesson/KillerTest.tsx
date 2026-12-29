'use client';

import { useMemo, useState } from 'react';
import { PROGRAMS } from '@/lib/killertest';

export function KillerTest() {
  const [at, setAt] = useState(0);
  const [tried, setTried] = useState<Record<number, number[]>>({});
  const p = PROGRAMS[at], results = useMemo(() => p.checks.map((c) => c.run()), [p]), mine = tried[at] ?? [];
  const foundIn = (i: number, t: number[]) => t.some((c) => !PROGRAMS[i].checks[c].run().ok), caught = foundIn(at, mine);
  const all = PROGRAMS.filter((_, i) => foundIn(i, tried[i] ?? [])).length, used = Object.values(tried).reduce((s, t) => s + t.length, 0);
  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0">Five programs. All of them run without an error message, and <strong>each one is wrong.</strong> Which check notices it?</p>
      <div className="mt-3 flex flex-wrap gap-1.5" role="tablist">
        {PROGRAMS.map((q, i) => <button key={q.name} type="button" role="tab" aria-selected={i === at} onClick={() => setAt(i)} className={`rounded border px-2.5 py-1 ${i === at ? 'border-fd-primary bg-fd-muted font-medium' : 'border-fd-border hover:bg-fd-muted'}`}>{q.name}{foundIn(i, tried[i] ?? []) && ' ✓'}</button>)}
      </div>
      <pre className="mt-3 overflow-x-auto rounded bg-fd-muted p-3 text-xs leading-relaxed"><code>{p.code}</code></pre>
      <div className="mt-3 space-y-1.5">
        {p.checks.map((c, i) => (
          <div key={c.ask}>
            <button type="button" disabled={mine.includes(i)} onClick={() => setTried({ ...tried, [at]: [...mine, i] })} className="w-full rounded border border-fd-border px-2.5 py-1.5 text-left enabled:hover:bg-fd-muted">{c.ask}</button>
            {mine.includes(i) && <p data-testid={`kt-${i}`} className={`m-0 mt-1 pl-2.5 text-xs ${results[i].ok ? 'text-fd-muted-foreground' : 'font-medium text-red-600 dark:text-red-500'}`}>{results[i].saw}. {results[i].ok ? 'Passed. It notices nothing.' : 'Caught!'}</p>}
          </div>
        ))}
      </div>
      {caught && <p data-testid="kt-bug" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2"><strong>{p.bug}</strong><br /><code className="text-xs">{p.fix}</code></p>}
      <p data-testid="kt-score" className="m-0 mt-3">Found: <strong>{all} of 5</strong>, with {used} check{used === 1 ? '' : 's'}.{all === 5 && (used === 5 ? ' Perfect: one check each.' : ' One check each would be enough.')}</p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">The checks are really carried out in your browser, with the wrong programs.</p>
    </figure>
  );
}
