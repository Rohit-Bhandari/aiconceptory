'use client';

import { useState } from 'react';
import raw from '@/lib/data/cache-limit.json';
import { served, type CacheCase } from '@/lib/cache-limit';

const { cases, possible } = raw as { cases: CacheCase[]; possible: number };

export function CacheLimit() {
  const [limit, setLimit] = useState(90);
  const [check, setCheck] = useState(false);
  const { hits, right, wrong } = served(cases, limit / 100, check);
  const bar = (n: number, color: string) => <span className="inline-block h-3" style={{ width: `${(100 * n) / cases.length}%`, background: color }} />;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <label className="block">
        <span className="flex justify-between">
          <span>Similarity at least</span>
          <strong className="tabular-nums">{(limit / 100).toFixed(2)}</strong>
        </span>
        <input type="range" min={70} max={99} value={limit} onChange={(e) => setLimit(Number(e.currentTarget.value))} className="mt-1 w-full accent-fd-primary" aria-label="Limit" />
      </label>
      <label className="mt-3 flex items-start gap-2">
        <input type="checkbox" checked={check} onChange={(e) => setCheck(e.currentTarget.checked)} className="mt-1 accent-fd-primary" />
        <span>Second check: a small language model must agree</span>
      </label>
      <div className="mt-4 flex w-full overflow-hidden rounded bg-fd-muted" aria-hidden="true">
        {bar(right, '#15803d')}
        {bar(wrong, '#dc2626')}
      </div>
      <p role="status" data-testid="cache-limit" className="m-0 mt-2">
        From the cache: <strong className="tabular-nums">{right} right</strong> (of {possible} possible) and <strong className="tabular-nums">{wrong} wrong</strong> answers.
        {wrong > right && ' More wrong than right.'}
      </p>
      <ul className="m-0 mt-3 max-h-72 list-none space-y-2 overflow-y-auto p-0" tabIndex={0} aria-label="Answers from the cache">
        {[...hits]
          .sort((a, b) => b.similarity - a.similarity)
          .map((c) => (
            <li key={c.asked} className="m-0 rounded border border-fd-border p-2" style={{ borderLeft: `4px solid ${c.fits ? '#15803d' : '#dc2626'}` }}>
              <p className="m-0 font-medium">{c.asked}</p>
              <p className="m-0 mt-0.5 text-xs text-fd-muted-foreground">
                <span className="tabular-nums">{c.similarity.toFixed(3)}</span> · stored: {c.stored} · “{c.answer}” · {c.fits ? 'fits' : 'wrong answer'}
              </p>
            </li>
          ))}
      </ul>
      {hits.length === 0 && <p className="m-0 mt-2 text-xs text-fd-muted-foreground">Nothing is similar enough. All questions go to the language model.</p>}
      <p className="m-0 mt-3 text-xs text-fd-muted-foreground">91 questions to the made-up parcel service from the notebook, with real similarities (bge-small) and real checks (Qwen3-VL 4B). It contains many traps on purpose.</p>
    </figure>
  );
}
