'use client';

import { useState } from 'react';
import { MODELS, countFlops, countParams, type TransformerConfig } from '@/lib/transformer';

const BLUE = '#2563eb';
const VIOLET = '#7c3aed';
const TEAL = '#0f766e';
const GREY = '#64748b';

const short = (x: number) => {
  for (const [size, unit] of [
    [1e12, ' trillion'],
    [1e9, ' billion'],
    [1e6, ' million'],
    [1e3, ' thousand'],
  ] as const)
    if (x >= size) return `${(x / size).toPrecision(3)}${unit}`;
  return String(x);
};

const CONTEXTS = [128, 512, 1024, 2048, 8192, 32768, 131072];

export function TransformerCalculator() {
  const [id, setId] = useState('gpt2');
  const [config, setConfig] = useState<TransformerConfig>(MODELS[1].config);
  const [t, setT] = useState(2);
  const preset = MODELS.find((m) => m.id === id);
  const p = countParams(config);
  const T = CONTEXTS[t];
  const f = countFlops(config, T);
  const parts = [
    { name: 'Embeddings', n: p.embeddings, color: GREY },
    { name: 'Attention (Q, K, V, output)', n: p.attention, color: BLUE },
    { name: 'Feed-forward', n: p.feedForward, color: VIOLET },
    { name: 'Norms', n: p.norms, color: '#d97706' },
    { name: 'Output layer', n: p.output, color: TEAL },
  ];
  const change = (part: Partial<TransformerConfig>) => {
    setId('custom');
    setConfig((c) => ({ ...c, ...part }));
  };
  const slider = (label: string, value: number, min: number, max: number, step: number, onChange: (x: number) => void, text = value.toLocaleString('en-US')) => (
    <label className="flex items-center gap-2 text-sm">
      <span className="w-28 shrink-0">{label}</span>
      <input aria-label={label} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.currentTarget.value))} className="min-w-0 flex-1 accent-fd-primary" />
      <span className="w-16 text-right tabular-nums">{text}</span>
    </label>
  );

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">Where do the parameters and the compute go? Start from a real model, then change its shape.</p>
      <div className="mt-3 grid gap-5 lg:grid-cols-2">
        <div className="min-w-0 space-y-2">
          <label className="flex min-w-0 flex-col gap-1 text-sm">
            <span>Model</span>
            <select
              value={id}
              onChange={(e) => {
                const m = MODELS.find((x) => x.id === e.currentTarget.value);
                if (!m) return;
                setId(m.id);
                setConfig(m.config);
              }}
              className="min-w-0 max-w-full rounded border border-fd-border bg-fd-background px-2 py-1"
            >
              {MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
              {id === 'custom' && <option value="custom">Your own</option>}
            </select>
          </label>
          {slider('Width d', config.d, config.heads, 128 * config.heads, config.heads, (d) => change({ d, dff: Math.round((config.dff / config.d) * d) }))}
          {slider('Decoder layers', config.layers, 1, 96, 1, (layers) => change({ layers }))}
          {config.encoder > 0 && slider('Encoder layers', config.encoder, 1, 96, 1, (encoder) => change({ encoder }))}
          {slider('Feed-forward', config.dff, config.d, 8 * config.d, config.d / 4, (dff) => change({ dff }))}
          {slider('Tokens read', t, 0, CONTEXTS.length - 1, 1, setT, T.toLocaleString('en-US'))}
          <p className="m-0 text-xs text-fd-muted-foreground">
            Vocabulary {config.vocab.toLocaleString('en-US')}; {config.heads} heads
            {config.kvHeads < config.heads ? ` sharing ${config.kvHeads} sets of keys and values` : ''}; {config.gated ? 'gated feed-forward (3 matrices)' : 'plain feed-forward (2 matrices)'};{' '}
            {config.tied ? 'the output layer reuses the embeddings' : 'separate output layer'}.
          </p>
        </div>
        <div className="min-w-0">
          <p className="m-0 text-sm">
            <strong className="text-base tabular-nums" data-testid="total">
              {p.total.toLocaleString('en-US')}
            </strong>{' '}
            parameters ({short(p.total)})
          </p>
          <div className="mt-2 flex h-5 overflow-hidden rounded" role="img" aria-label="Share of parameters by part">
            {parts.map((x) => (
              <span key={x.name} style={{ width: `${(100 * x.n) / p.total}%`, background: x.color }} />
            ))}
          </div>
          <ul className="m-0 mt-2 list-none space-y-0.5 p-0 text-sm tabular-nums">
            {parts.map((x) => (
              <li key={x.name} className="flex items-center gap-2">
                <span className="inline-block size-3 shrink-0 rounded-sm" style={{ background: x.color }} />
                <span className="min-w-0 flex-1">{x.name}</span>
                <span>{x.n ? short(x.n) : 'none'}</span>
                <span className="w-12 text-right text-fd-muted-foreground">{((100 * x.n) / p.total).toFixed(1)}%</span>
              </li>
            ))}
          </ul>
          <p className="m-0 mt-3 text-sm" data-testid="flops">
            Reading {T.toLocaleString('en-US')} tokens once takes about {short(f.total)} operations: {((100 * f.weights) / f.total).toFixed(0)}% multiplying by
            weights (grows with the length) and {((100 * f.scores) / f.total).toFixed(0)}% on attention scores and averages (grows with the length squared).
          </p>
          <p role="status" className="m-0 mt-2 text-sm">
            {preset && T > (config.learnedPositions || Infinity)
              ? `This model has only ${config.learnedPositions.toLocaleString('en-US')} learned positions, so it could not read this many tokens.`
              : p.feedForward > p.attention
                ? 'The feed-forward blocks hold more parameters than attention does.'
                : 'Here attention holds at least as many parameters as the feed-forward blocks.'}
          </p>
        </div>
      </div>
    </figure>
  );
}
