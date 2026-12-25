'use client';

import { useMemo, useState } from 'react';
import raw from '@/lib/data/page-heat.json';
import { best, decode, score, type HeatCase } from '@/lib/page-heat';

const cases = raw as HeatCase[];
const button = 'rounded border border-fd-border px-2 py-0.5 hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';

export function PageHeat() {
  const [c, setC] = useState(0);
  const [w, setW] = useState(cases[0].words.indexOf('emergency'));
  const [p, setP] = useState(cases[0].right);
  const { question, words, pages } = cases[c];
  const sims = useMemo(() => cases[c].pages.map((x) => decode(x, cases[c].words.length)), [c]);
  const scores = pages.map((x, i) => score(sims[i], x));
  const winner = scores.indexOf(Math.max(...scores));
  const page = pages[p];
  const row = sims[p][w];
  const top = best(row, page.cols);
  const low = Math.min(...row);
  const range = Math.max(1, Math.max(...sims.flatMap((s) => [...s[w]])) - low);

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <div className="flex flex-wrap gap-1" role="group" aria-label="Question">
        {cases.map((x, i) => (
          <button key={x.name} type="button" aria-pressed={i === c} className={button} onClick={() => { setC(i); setW(Math.max(0, x.words.findIndex((n) => ['emergency', 'stand', 'energy'].includes(n)))); setP(x.right); }}>
            {x.name}
          </button>
        ))}
      </div>
      <p className="m-0 mt-3 font-medium">{question}</p>
      <div className="mt-3 flex flex-wrap items-center gap-1" role="group" aria-label="Word">
        <span className="mr-1">Word:</span>
        {words.map((x, i) => (
          <button key={i} type="button" aria-pressed={i === w} onClick={() => setW(i)} className={button}>
            {x}
          </button>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-1" role="group" aria-label="Page">
        <span className="mr-1">Page:</span>
        {pages.map((x, i) => (
          <button key={x.file} type="button" aria-pressed={i === p} onClick={() => setP(i)} className={button}>
            {x.title} <span className="tabular-nums">({scores[i].toFixed(2)})</span>
          </button>
        ))}
      </div>
      <div className="relative mt-3 overflow-hidden rounded border border-fd-border bg-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/lessons/page-heat/${page.file}`} alt={`Page "${page.title}" of the made-up report`} width={700} height={630} className="block h-auto w-full" />
        <svg viewBox={`0 0 ${page.cols} ${page.rows}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
          {Array.from(row, (v, i) => {
            const o = ((v - low) / range) ** 2 * 0.75;
            return o < 0.06 ? null : <rect key={i} x={i % page.cols} y={Math.floor(i / page.cols)} width={1} height={1} fill="#ea580c" fillOpacity={o.toFixed(2)} />;
          })}
          <rect x={top.col} y={top.row} width={1} height={1} fill="none" stroke="#111827" strokeWidth={0.18} />
        </svg>
      </div>
      <div role="status" data-testid="page-heat" className="mt-3 space-y-1">
        <p className="m-0">
          Best square for “{words[w]}” on this page: {top.value.toFixed(2)} (black frame).
        </p>
        <p className="m-0">
          Sum for the whole question: <strong className="tabular-nums">{scores[p].toFixed(2)}</strong>.{' '}
          {p === winner ? 'This page wins.' : `“${pages[winner].title}” wins with ${scores[winner].toFixed(2)}.`}
        </p>
      </div>
      <p className="m-0 mt-3 text-xs text-fd-muted-foreground">Real values from ColQwen2 for pages of the made-up report from the notebook. Orange: similar to the chosen word. The model cuts rare names into pieces, and adds some extra vectors to each question; they are part of the sum.</p>
    </figure>
  );
}
