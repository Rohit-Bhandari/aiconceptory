'use client';

import { useState } from 'react';
import { claudeTokens, LLAVA_TOKENS, qwenTokens, smolTokens } from '@/lib/image-tokens';

const VIOLET = '#7c3aed';
const PICTURES = [
  { name: 'Small photo', w: 512, h: 512 },
  { name: 'Phone screenshot', w: 1170, h: 2532 },
  { name: 'HD screenshot', w: 1920, h: 1080 },
  { name: 'Scanned A4 page', w: 1240, h: 1754 },
  { name: 'Phone camera photo', w: 4000, h: 3000 },
];
const SCALES = [100, 75, 50, 25];

interface Result {
  tokens: number;
  columns: number;
  rows: number;
  how: string;
}

export const RULES: { name: string; rule: (w: number, h: number) => Result }[] = [
  {
    name: 'LLaVA-1.5',
    rule: () => ({ tokens: LLAVA_TOKENS, columns: 24, rows: 24, how: 'Fixed size: every picture becomes 336 × 336 pixels, whatever it shows.' }),
  },
  {
    name: 'SmolVLM',
    rule: (w, h) => {
      const r = smolTokens(w, h);
      return { tokens: r.tokens, columns: r.columns, rows: r.rows, how: `Tiles: ${r.columns} × ${r.rows} pieces and one small overview, 64 tokens each. Small pictures are enlarged first.` };
    },
  },
  {
    name: 'Qwen3-VL',
    rule: (w, h) => {
      const r = qwenTokens(w, h);
      return { tokens: r.tokens, columns: r.width / 32, rows: r.height / 32, how: `Own size: read at ${r.width.toLocaleString('en-US')} × ${r.height.toLocaleString('en-US')} pixels, one token for every 32 × 32.` };
    },
  },
  {
    name: 'Claude (high resolution)',
    rule: (w, h) => {
      const r = claudeTokens(w, h);
      const shrunk = r.width !== w;
      return {
        tokens: r.tokens,
        columns: Math.ceil(r.width / 28),
        rows: Math.ceil(r.height / 28),
        how: `Own size with a limit: ${shrunk ? `shrunk to ${r.width.toLocaleString('en-US')} × ${r.height.toLocaleString('en-US')}` : 'not shrunk'}, one token for every 28 × 28.`,
      };
    },
  },
];

export function ImageTokens() {
  const [p, setP] = useState(3);
  const [scale, setScale] = useState(100);
  const [m, setM] = useState(2);
  const pic = PICTURES[p];
  const w = Math.round((pic.w * scale) / 100);
  const h = Math.round((pic.h * scale) / 100);
  const r = RULES[m].rule(w, h);
  const covers = Math.round(Math.sqrt((pic.w * pic.h) / r.tokens));
  const long = Math.max(pic.w, pic.h);
  const [bw, bh] = [(220 * pic.w) / long, (220 * pic.h) / long];
  const button = 'rounded border border-fd-border px-2 py-0.5 hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0">Pick a picture and a model. The grid shows what each token covers.</p>
      <div className="mt-3 flex flex-wrap gap-1" role="group" aria-label="Picture">
        {PICTURES.map((x, i) => (
          <button key={x.name} type="button" aria-pressed={i === p} onClick={() => setP(i)} className={button}>
            {x.name}
          </button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1" role="group" aria-label="Send at">
        <span className="mr-1">Send at:</span>
        {SCALES.map((s) => (
          <button key={s} type="button" aria-pressed={s === scale} onClick={() => setScale(s)} className={`${button} tabular-nums`}>
            {s}%
          </button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-1" role="group" aria-label="Model">
        {RULES.map((x, i) => (
          <button key={x.name} type="button" aria-pressed={i === m} onClick={() => setM(i)} className={button}>
            {x.name}
          </button>
        ))}
      </div>
      <div className="mt-4 grid items-center gap-4 sm:grid-cols-[230px_1fr]">
        <svg viewBox={`0 0 ${bw + 2} ${bh + 2}`} className="mx-auto h-auto max-h-[230px] w-auto max-w-full" style={{ width: bw + 2 }} role="img" aria-label={`${pic.name} divided into ${r.columns} by ${r.rows} parts`}>
          <rect x={1} y={1} width={bw} height={bh} fill={VIOLET} fillOpacity={0.12} stroke={VIOLET} />
          {Array.from({ length: r.columns - 1 }, (_, i) => (
            <line key={`c${i}`} x1={1 + ((i + 1) * bw) / r.columns} x2={1 + ((i + 1) * bw) / r.columns} y1={1} y2={1 + bh} stroke={VIOLET} strokeWidth={0.5} strokeOpacity={0.6} />
          ))}
          {Array.from({ length: r.rows - 1 }, (_, i) => (
            <line key={`r${i}`} y1={1 + ((i + 1) * bh) / r.rows} y2={1 + ((i + 1) * bh) / r.rows} x1={1} x2={1 + bw} stroke={VIOLET} strokeWidth={0.5} strokeOpacity={0.6} />
          ))}
        </svg>
        <div role="status" data-testid="image-tokens">
          <p className="m-0 text-2xl font-semibold tabular-nums">{r.tokens.toLocaleString('en-US')} tokens</p>
          <p className="m-0 mt-1">about as much as {(Math.round((r.tokens * 0.75) / 10) * 10).toLocaleString('en-US')} English words</p>
          <p className="m-0 mt-2 tabular-nums">
            Sent: {w.toLocaleString('en-US')} × {h.toLocaleString('en-US')} pixels
          </p>
          <p className="m-0 mt-1">{r.how}</p>
          <p className="m-0 mt-1">
            One token stands for about {covers} × {covers} pixels of the original picture.
          </p>
        </div>
      </div>
      <p className="m-0 mt-3 text-xs text-fd-muted-foreground">
        For SmolVLM the grid shows the tiles, not single tokens. Rules as published in December 2026: they differ between models and change over time, so check your provider&apos;s documentation.
      </p>
    </figure>
  );
}
