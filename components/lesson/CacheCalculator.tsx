'use client';

import { useState } from 'react';
import { bytesPerToken, CACHE_MODELS, plan } from '@/lib/kv-cache';

const CARDS = [
  { gb: 24, label: '24 GB' },
  { gb: 80, label: '80 GB' },
  { gb: 320, label: '4 × 80 GB' },
];
const LENGTHS = [2000, 8000, 32000, 128000];
const BITS = [16, 8, 4];
const [WEIGHTS, CACHE] = ['#2563eb', '#ea580c'];

const gb = (x: number) => (x < 1 ? `${Math.round(x * 1000)} MB` : `${x < 100 ? x.toFixed(1) : Math.round(x)} GB`);

export function CacheCalculator() {
  const [m, setM] = useState(1);
  const [c, setC] = useState(0);
  const [tokens, setTokens] = useState(8000);
  const [bits, setBits] = useState(16);
  const model = CACHE_MODELS[m];
  const card = CARDS[c];
  const { weights, perText, texts, cache } = plan(model, card.gb, tokens, bits);
  const fits = weights < card.gb * 0.9;
  const button = 'rounded border border-fd-border px-2 py-0.5 tabular-nums hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Model">
        <span className="mr-1">Model:</span>
        {CACHE_MODELS.map((x, i) => (
          <button key={x.name} type="button" aria-pressed={i === m} onClick={() => setM(i)} className={button}>
            {x.name}
          </button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1" role="group" aria-label="Memory">
        <span className="mr-1">GPU memory:</span>
        {CARDS.map((x, i) => (
          <button key={x.gb} type="button" aria-pressed={i === c} onClick={() => setC(i)} className={button}>
            {x.label}
          </button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1" role="group" aria-label="Tokens per text">
        <span className="mr-1">Tokens per text:</span>
        {LENGTHS.map((x) => (
          <button key={x} type="button" aria-pressed={x === tokens} onClick={() => setTokens(x)} className={button}>
            {x.toLocaleString('en-US')}
          </button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1" role="group" aria-label="Bits in the cache">
        <span className="mr-1">Cache in:</span>
        {BITS.map((x) => (
          <button key={x} type="button" aria-pressed={x === bits} onClick={() => setBits(x)} className={button}>
            {x} bits
          </button>
        ))}
      </div>
      <div role="status" data-testid="cache-calculator" className="mt-4 tabular-nums">
        <p className="m-0 text-lg font-semibold">
          {fits ? `${texts.toLocaleString('en-US')} ${texts === 1 ? 'text fits' : 'texts fit'} at the same time` : 'The model itself does not fit'}
        </p>
        <p className="m-0 mt-1">
          The cache needs {gb((bytesPerToken(model, bits) * 1000) / 1e9)} for 1,000 tokens, so {gb(perText)} for one text. The weights need {gb(weights)}.
        </p>
      </div>
      <div className="mt-3 flex h-7 overflow-hidden rounded bg-fd-muted" role="img" aria-label={`Weights ${gb(weights)}, cache ${gb(cache)}, of ${card.gb} GB`}>
        <div style={{ width: `${Math.min(100, (100 * weights) / card.gb)}%`, background: WEIGHTS }} />
        <div className="border-l border-fd-card" style={{ width: `${fits ? (100 * cache) / card.gb : 0}%`, background: CACHE }} />
      </div>
      <p className="m-0 mt-2 flex flex-wrap gap-x-4 gap-y-1">
        <span>
          <span className="mr-1.5 inline-block h-3 w-3 rounded-sm align-[-1px]" style={{ background: WEIGHTS }} />
          weights
        </span>
        <span>
          <span className="mr-1.5 inline-block h-3 w-3 rounded-sm align-[-1px]" style={{ background: CACHE }} />
          cache
        </span>
        <span>
          <span className="mr-1.5 inline-block h-3 w-3 rounded-sm border border-fd-border bg-fd-muted align-[-1px]" />
          free
        </span>
      </p>
      <p className="m-0 mt-3 text-xs text-fd-muted-foreground">Weights in 16 bits. A tenth of the memory is kept free for working space. Real servers need a little more, and never fill the memory perfectly.</p>
    </figure>
  );
}
