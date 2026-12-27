'use client';

import { useState } from 'react';
import { PROFILES, tries, type Profile } from '@/lib/tryagain';

export function TryAgain() {
  const [profile, setProfile] = useState<Profile>('same');
  const [k, setK] = useState(4);
  const r = tries(profile, k);
  const pct = (v: number) => `${Math.round(v * 100)}%`;
  const rows = [
    { label: 'At least once (pass@k)', value: r.once, colour: '#1d4ed8' },
    { label: 'Every time (pass^k)', value: r.always, colour: '#ea580c' },
  ];

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0 font-medium">Three agents, all with 75% on average</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {(Object.keys(PROFILES) as Profile[]).map((p) => (
          <button
            key={p}
            type="button"
            aria-pressed={p === profile}
            onClick={() => setProfile(p)}
            className={`rounded border px-2 py-1 text-xs ${p === profile ? 'border-fd-primary bg-fd-primary text-fd-primary-foreground' : 'border-fd-border'}`}
          >
            {PROFILES[p].label}
          </button>
        ))}
      </div>
      <label className="mt-3 block text-xs">
        Tries per task: {k}
        <input type="range" min={1} max={8} value={k} onChange={(e) => setK(Number(e.target.value))} className="mt-1 block w-full" />
      </label>
      <div className="mt-3 space-y-3">
        {rows.map((x) => (
          <div key={x.label}>
            <p className="m-0 flex justify-between text-xs">
              <span>{x.label}</span>
              <strong>{x.value < 1 && x.value > 0.995 ? 'over 99%' : pct(x.value)}</strong>
            </p>
            <div className="mt-1 h-3 rounded bg-fd-muted">
              <div className="h-3 rounded" style={{ width: pct(x.value), background: x.colour }} />
            </div>
          </div>
        ))}
      </div>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        {k === 1
          ? 'With one try, all three agents look exactly the same.'
          : profile === 'split'
            ? 'More tries change nothing. This agent is reliable, and there are tasks that it cannot do.'
            : `Of 100 tasks, about ${Math.round(r.always * 100)} work every time, and about ${Math.round((r.once - r.always) * 100)} only sometimes.`}
      </p>
    </figure>
  );
}
