'use client';

import { useState } from 'react';
import raw from '@/lib/data/query-lab.json';
import { combine, firstRight, type QueryCase, type Way } from '@/lib/query-lab';

const CASES = raw as QueryCase[];
const WAYS: { key: Way; name: string }[] = [
  { key: 'question', name: 'The question itself' },
  { key: 'rewrite', name: 'A better question' },
  { key: 'versions', name: 'Three other versions' },
  { key: 'invented', name: 'An invented answer (HyDE)' },
];
const button = 'rounded border border-fd-border px-2 py-0.5 hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';
const placeText = (n: number) => (n ? `place ${n}` : 'not among the first 20');

export function QueryLab() {
  const [which, setWhich] = useState(0);
  const [ways, setWays] = useState<Way[]>(['question']);
  const c = CASES[which];
  const order = combine(c, ways);
  const place = firstRight(order, c.right);
  const toggle = (w: Way) => setWays((old) => (old.includes(w) ? old.filter((x) => x !== w) : WAYS.map((x) => x.key).filter((x) => x === w || old.includes(x))));
  const textOf = (w: Way) => (w === 'question' ? c.question : w === 'versions' ? c.versions.join(' / ') : c[w]);

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <div className="flex flex-wrap gap-1" role="group" aria-label="Example">
        {CASES.map((x, i) => (
          <button key={x.label} type="button" aria-pressed={i === which} onClick={() => setWhich(i)} className={button}>
            {x.label}
          </button>
        ))}
      </div>
      <p className="m-0 mt-3">What do you send to the search? You can choose several:</p>
      <ul className="m-0 mt-2 list-none space-y-2 p-0">
        {WAYS.map((w) => (
          <li key={w.key} className="rounded border border-fd-border px-3 py-2">
            <label className="flex items-start gap-2">
              <input type="checkbox" checked={ways.includes(w.key)} onChange={() => toggle(w.key)} className="mt-1 accent-fd-primary" />
              <span className="min-w-0">
                <span className="font-medium">{w.name}</span>
                <span className="ml-2 tabular-nums text-fd-muted-foreground">alone: {placeText(firstRight(combine(c, [w.key]), c.right))}</span>
                <span className="mt-0.5 block text-xs leading-5 text-fd-muted-foreground">{textOf(w.key)}</span>
              </span>
            </label>
          </li>
        ))}
      </ul>
      <div role="status" data-testid="query-lab" className="mt-3">
        {ways.length === 0 ? (
          <p className="m-0">Choose at least one.</p>
        ) : (
          <>
            <p className="m-0">
              With your choice, the right text is <strong>{place ? `at place ${place}` : 'not found'}</strong>.
            </p>
            <ol className="m-0 mt-2 list-none space-y-1 p-0 text-xs leading-5">
              {order.slice(0, 3).map((id, i) => (
                <li key={id} className={`rounded border px-2 py-1 ${c.right.includes(id) ? 'border-2 border-green-700 dark:border-green-500' : 'border-fd-border'}`}>
                  <span className="mr-1 tabular-nums text-fd-muted-foreground">{i + 1}.</span>
                  {c.texts[id]}
                  {c.right.includes(id) && <span className="ml-1 font-semibold text-green-700 dark:text-green-400">right</span>}
                </li>
              ))}
            </ol>
          </>
        )}
      </div>
      <p className="m-0 mt-3">{c.note}</p>
      <p className="m-0 mt-3 text-xs text-fd-muted-foreground">Real texts of Qwen2.5-3B-Instruct, real vector search in the NanoBEIR collections. Long texts are shortened.</p>
    </figure>
  );
}
