'use client';

import { useState } from 'react';
import raw from '@/lib/data/rerank.json';
import { duration, firstRight, rerank, type Candidate } from '@/lib/rerank';

const BLUE = '#2563eb';
const VIOLET = '#7c3aed';
const DEPTHS = [0, 5, 10, 20, 50];
const SIZES = [1000, 5183, 100_000, 1_000_000, 100_000_000];
const HARDWARE = [
  { name: 'Laptop CPU', pair: 20 },
  { name: 'One GPU', pair: 0.5 },
];

export interface RerankData {
  queries: { text: string; note: string; candidates: Candidate[] }[];
}
export const DATA = raw as unknown as RerankData;

function List({ title, items, score, color, testId }: { title: string; items: Candidate[]; score: 'bi' | 'cross'; color: string; testId: string }) {
  return (
    <div className="min-w-0">
      <p className="m-0 text-sm font-semibold" style={{ color: 'inherit' }}>
        <span className="mr-1.5 inline-block size-3 rounded-sm align-middle" style={{ background: color }} />
        {title}
      </p>
      <ol className="m-0 mt-2 list-none space-y-1 p-0 text-sm" data-testid={testId}>
        {items.slice(0, 5).map((c, i) => (
          <li key={c.title + i} className={`rounded border px-2 py-1 ${c.right ? 'border-2 border-fd-foreground font-semibold' : 'border-fd-border'}`}>
            <span className="mr-1 tabular-nums text-fd-muted-foreground">{i + 1}.</span>
            {c.title}
            <span className="ml-1 text-xs font-normal tabular-nums text-fd-muted-foreground">
              ({c[score].toFixed(score === 'bi' ? 2 : 1).replace('-', '−')}
              {c.right ? ', right answer' : ''})
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function RerankExplorer() {
  const [q, setQ] = useState(0);
  const [depth, setDepth] = useState(50);
  const [size, setSize] = useState(3);
  const [hw, setHw] = useState(0);
  const { text, candidates, note } = DATA.queries[q];
  const after = rerank(candidates, depth);
  const [was, now] = [firstRight(candidates), firstRight(after)];
  const pair = HARDWARE[hw].pair;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">Real scores from the notebook: a claim is searched against 5,183 scientific abstracts, and the cross-encoder re-sorts the bi-encoder&apos;s best candidates.</p>
      <label className="mt-3 flex min-w-0 flex-col gap-1 text-sm">
        <span>Claim to check</span>
        <select value={q} onChange={(e) => setQ(Number(e.currentTarget.value))} className="min-w-0 max-w-full rounded border border-fd-border bg-fd-background px-2 py-1">
          {DATA.queries.map((x, i) => (
            <option key={x.text} value={i}>
              {x.text}
            </option>
          ))}
        </select>
      </label>
      <div className="mt-3 flex flex-wrap items-center gap-1 text-sm" role="group" aria-label="Candidates to rerank">
        <span className="mr-1">Candidates to rerank:</span>
        {DEPTHS.map((d) => (
          <button
            key={d}
            type="button"
            aria-pressed={d === depth}
            onClick={() => setDepth(d)}
            className="rounded border border-fd-border px-2 py-0.5 tabular-nums hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold"
          >
            {d}
          </button>
        ))}
      </div>
      <div className="mt-4 grid gap-5 sm:grid-cols-2">
        <List title="Bi-encoder's top 5" items={candidates} score="bi" color={BLUE} testId="before" />
        <List title={depth ? `After reranking the top ${depth}` : 'No reranking'} items={after} score={depth ? 'cross' : 'bi'} color={VIOLET} testId="after" />
      </div>
      <p role="status" className="m-0 mt-3 text-sm">
        The right abstract is at position {was} for the bi-encoder and {now} after reranking.{' '}
        {depth > 0 && was > depth ? `It sits outside the top ${depth}, so the reranker never saw it.` : depth === 50 ? note : ''}
      </p>
      <div className="mt-4 border-t border-fd-border pt-3 text-sm">
        <p className="m-0 font-semibold">What would it cost?</p>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
          <label className="flex min-w-0 items-center gap-2">
            <span>Texts in the collection</span>
            <input aria-label="Texts in the collection" type="range" min={0} max={SIZES.length - 1} value={size} onChange={(e) => setSize(Number(e.currentTarget.value))} className="w-28 accent-fd-primary" />
            <span className="tabular-nums">{SIZES[size].toLocaleString('en-US')}</span>
          </label>
          <label className="flex items-center gap-2">
            <span>On</span>
            <select value={hw} onChange={(e) => setHw(Number(e.currentTarget.value))} className="rounded border border-fd-border bg-fd-background px-2 py-1">
              {HARDWARE.map((h, i) => (
                <option key={h.name} value={i}>
                  {h.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <ul className="m-0 mt-2 list-none space-y-0.5 p-0 tabular-nums" data-testid="cost">
          <li>
            Cross-encoder over everything: <strong>{duration(pair * SIZES[size])}</strong> per query
          </li>
          <li>
            Reranking only {depth} candidates: <strong>{duration(pair * depth)}</strong> per query, whatever the size of the collection
          </li>
        </ul>
        <p className="m-0 mt-1 text-xs text-fd-muted-foreground">
          Rough figures for a small 6-layer cross-encoder and texts of about 250 tokens: {HARDWARE[0].pair} ms per pair on a CPU, {HARDWARE[1].pair} ms on a GPU with large batches.
        </p>
      </div>
    </figure>
  );
}
