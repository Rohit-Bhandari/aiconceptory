'use client';

import { useState } from 'react';

const BLUE = '#2563eb';
const VIOLET = '#7c3aed';
const TEAL = '#0f766e';
const SRC = ['the', 'cat', 'sat', 'on', 'the', 'mat'];
const TGT = ['le', 'chat', 'est', 'assis'];

type Family = 'encoder' | 'decoder' | 'both';
interface Grid {
  title: string;
  rows: string[];
  cols: string[];
  color: string;
  sees: (i: number, j: number) => boolean;
}

export const FAMILIES: Record<Family, { name: string; models: string; grids: Grid[]; input: string; target: string; trained: string; use: string }> = {
  encoder: {
    name: 'Encoder-only',
    models: 'BERT, RoBERTa, DeBERTa, ModernBERT',
    grids: [{ title: 'Self-attention: every token sees every token', rows: SRC, cols: SRC, color: BLUE, sees: () => true }],
    trained: 'Fill in masked words',
    input: 'the cat [MASK] on the mat',
    target: 'sat (only the masked position counts)',
    use: 'Turns text into vectors or labels, in one pass: classification, tagging, embeddings, reranking.',
  },
  decoder: {
    name: 'Decoder-only',
    models: 'GPT, Llama, Qwen, Mistral',
    grids: [{ title: 'Self-attention: only itself and earlier tokens', rows: SRC, cols: SRC, color: VIOLET, sees: (i, j) => j <= i }],
    trained: 'Predict the next token',
    input: 'the cat sat on the',
    target: 'cat sat on the mat (every position counts)',
    use: 'Writes text, one token at a time: chat, code, and any task you can put into a prompt.',
  },
  both: {
    name: 'Encoder-decoder',
    models: 'Original Transformer, T5, BART, Whisper',
    grids: [
      { title: 'Encoder: every source token sees every source token', rows: SRC, cols: SRC, color: BLUE, sees: () => true },
      { title: 'Decoder: earlier output tokens only', rows: TGT, cols: TGT, color: VIOLET, sees: (i, j) => j <= i },
      { title: 'Cross-attention: each output token sees the whole source', rows: TGT, cols: SRC, color: TEAL, sees: () => true },
    ],
    trained: 'Rebuild missing spans (T5)',
    input: 'the cat <X> the mat',
    target: '<X> sat on <Y>',
    use: 'Turns one sequence into another: translation, summarising, speech to text.',
  },
};

function Mask({ g }: { g: Grid }) {
  const c = 26;
  return (
    <div className="min-w-0">
      <p className="m-0 text-xs text-fd-muted-foreground">{g.title}</p>
      <svg viewBox={`0 0 ${48 + g.cols.length * c} ${20 + g.rows.length * c}`} className="mt-1 h-auto w-full" style={{ maxWidth: 48 + g.cols.length * c + 40 }} role="img" aria-label={g.title}>
        {g.cols.map((t, j) => (
          <text key={j} x={48 + j * c + c / 2} y={13} textAnchor="middle" fontSize={10} fill="currentColor">
            {t}
          </text>
        ))}
        {g.rows.map((t, i) => (
          <g key={i}>
            <text x={42} y={20 + i * c + 17} textAnchor="end" fontSize={11} fill="currentColor">
              {t}
            </text>
            {g.cols.map((_, j) => (
              <rect key={j} data-sees={g.sees(i, j)} x={48 + j * c} y={20 + i * c} width={c - 2} height={c - 2} rx={3} fill={g.sees(i, j) ? g.color : 'none'} stroke="currentColor" strokeOpacity={g.sees(i, j) ? 0 : 0.25} />
            ))}
          </g>
        ))}
      </svg>
    </div>
  );
}

export function ModelFamilies() {
  const [f, setF] = useState<Family>('encoder');
  const m = FAMILIES[f];
  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <div className="flex flex-wrap gap-1 text-sm" role="group" aria-label="Model family">
        {(Object.keys(FAMILIES) as Family[]).map((k) => (
          <button
            key={k}
            type="button"
            aria-pressed={k === f}
            onClick={() => setF(k)}
            className="rounded border border-fd-border px-2.5 py-1 hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold"
          >
            {FAMILIES[k].name}
          </button>
        ))}
      </div>
      <p className="m-0 mt-3 text-sm text-fd-muted-foreground">{m.models}</p>
      <div className={`mt-3 grid gap-4 ${m.grids.length > 1 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
        {m.grids.map((g) => (
          <Mask key={g.title} g={g} />
        ))}
        <dl className={`m-0 space-y-2 text-sm ${m.grids.length > 1 ? 'sm:col-span-3' : ''}`}>
          <div>
            <dt className="font-semibold">Trained to</dt>
            <dd className="m-0">{m.trained}</dd>
          </div>
          <div>
            <dt className="font-semibold">Example</dt>
            <dd className="m-0">
              Input: <code>{m.input}</code>
              <br />
              Target: <code>{m.target}</code>
            </dd>
          </div>
          <div>
            <dt className="font-semibold">Good at</dt>
            <dd className="m-0">{m.use}</dd>
          </div>
        </dl>
      </div>
      <p className="m-0 mt-3 text-xs text-fd-muted-foreground">Rows are the tokens that look, columns are the tokens they look at. A filled square means &quot;may look&quot;.</p>
    </figure>
  );
}
