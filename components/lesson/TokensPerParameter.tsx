'use client';

import { useState } from 'react';

const BLUE = '#2563eb';
const VIOLET = '#7c3aed';

export interface PublishedModel {
  name: string;
  year: number;
  /** Billions of parameters. */
  params: number;
  /** Billions of training tokens. */
  tokens: number;
  note: string;
}

/** Sizes and token counts as published: GPT-3, Gopher and Chinchilla from arXiv 2203.15556, Llama 3 from arXiv 2407.21783. */
export const MODELS: PublishedModel[] = [
  { name: 'GPT-3', year: 2020, params: 175, tokens: 300, note: 'Big model, little text. This was normal in 2020.' },
  { name: 'Gopher', year: 2021, params: 280, tokens: 300, note: 'Even bigger, with the same amount of text.' },
  { name: 'Chinchilla', year: 2022, params: 70, tokens: 1400, note: 'Four times smaller than Gopher, with nearly five times the text, and clearly better.' },
  { name: 'Llama 3 405B', year: 2024, params: 405, tokens: 15600, note: 'The flagship: close to the best size for its training budget, by its own team’s estimate.' },
  { name: 'Llama 3 70B', year: 2024, params: 70, tokens: 15000, note: 'Trained much longer than the budget rule suggests, so that it is cheaper to run.' },
  { name: 'Llama 3 8B', year: 2024, params: 8, tokens: 15000, note: 'Used about as much training compute as Chinchilla, but costs roughly nine times less to run.' },
];

export const ratio = (m: PublishedModel) => m.tokens / m.params;
/** The usual estimate for a dense model: 6 operations per parameter per token. */
export const operations = (m: PublishedModel) => 6 * m.params * 1e9 * m.tokens * 1e9;

const short = (r: number) => (r < 10 ? r.toFixed(1) : Math.round(r).toLocaleString('en-US'));

function power(x: number) {
  const e = Math.floor(Math.log10(x));
  return (
    <>
      {(x / 10 ** e).toFixed(1)} × 10<sup>{e}</sup>
    </>
  );
}

export function TokensPerParameter() {
  const [i, setI] = useState(2);
  const m = MODELS[i];
  const max = Math.log10(3000);
  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">Training tokens for each parameter. Pick a model to see its numbers.</p>
      <ul className="m-0 mt-3 list-none space-y-1.5 p-0 text-sm" aria-label="Tokens per parameter">
        {MODELS.map((x, k) => (
          <li key={x.name}>
            <button type="button" aria-pressed={k === i} onClick={() => setI(k)} className="block w-full rounded border border-transparent px-2 py-1 text-left hover:bg-fd-accent aria-pressed:border-fd-foreground">
              <span className="flex justify-between gap-3">
                <span className={k === i ? 'font-semibold' : ''}>
                  {x.name} <span className="font-normal text-fd-muted-foreground">({x.year})</span>
                </span>
                <span className="tabular-nums">{short(ratio(x))}</span>
              </span>
              <span className="relative mt-1 block h-3 rounded-sm bg-fd-muted">
                <span className="block h-3 rounded-sm" style={{ width: `${(100 * Math.log10(1 + ratio(x))) / max}%`, background: k === i ? VIOLET : BLUE, opacity: k === i ? 1 : 0.6 }} />
                <span className="absolute -top-0.5 h-4 border-l-2 border-dashed border-fd-foreground" style={{ left: `${(100 * Math.log10(21)) / max}%` }} />
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">The dashed line marks 20 tokens per parameter. Each bar is on a log scale, because the largest ratio is more than 1,000 times the smallest.</p>
      <div className="mt-4 border-t border-fd-border pt-3 text-sm" role="status" data-testid="model">
        <p className="m-0 font-semibold">{m.name}</p>
        <p className="m-0 mt-1 tabular-nums">
          {m.params} billion parameters, {m.tokens >= 1000 ? `${m.tokens / 1000} trillion` : `${m.tokens} billion`} tokens
        </p>
        <p className="m-0 mt-1 tabular-nums">
          Training compute: 6 × parameters × tokens ≈ <strong>{power(operations(m))}</strong> operations
        </p>
        <p className="m-0 mt-1">{m.note}</p>
      </div>
    </figure>
  );
}
