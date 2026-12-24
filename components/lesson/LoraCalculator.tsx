'use client';

import { useState } from 'react';
import { loraWeights, MODELS, modelWeights, PLACES, trainingBytes, type Method } from '@/lib/lora';

const METHODS: { id: Method; label: string; color: string }[] = [
  { id: 'full', label: 'Full fine-tuning', color: '#b45309' },
  { id: 'LoRA', label: 'LoRA', color: '#2563eb' },
  { id: 'QLoRA', label: 'QLoRA (4 bits)', color: '#15803d' },
];
const RANKS = [1, 4, 8, 16, 32, 64];
const CARDS = [8, 16, 24, 48, 80];

const big = (n: number) => (n >= 1e9 ? `${(n / 1e9).toFixed(1)} billion` : n >= 1e6 ? `${(n / 1e6).toFixed(1)} million` : n.toLocaleString('en-US'));
const size = (b: number) => (b >= 1e9 ? `${(b / 1e9).toFixed(b >= 1e11 ? 0 : 1)} GB` : `${(b / 1e6).toFixed(b >= 1e7 ? 0 : 1)} MB`);

export function LoraCalculator() {
  const [m, setM] = useState(1);
  const [p, setP] = useState(0);
  const [rank, setRank] = useState(8);
  const model = MODELS[m];
  const place = PLACES[p];
  const { total } = modelWeights(model);
  const added = loraWeights(model, place, rank);
  const needs = METHODS.map((x) => ({ ...x, bytes: trainingBytes(model, x.id, place, rank) }));
  const most = needs[0].bytes;
  const card = (bytes: number) => CARDS.find((c) => c * 1e9 > bytes * 1.15);
  const button = 'rounded border border-fd-border px-2 py-0.5 hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Model">
        <span className="mr-1">Model:</span>
        {MODELS.map((x, i) => (
          <button key={x.name} type="button" aria-pressed={i === m} onClick={() => setM(i)} className={button}>
            {x.name}
          </button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1" role="group" aria-label="Where to add">
        <span className="mr-1">Add to:</span>
        {PLACES.map((x, i) => (
          <button key={x} type="button" aria-pressed={i === p} onClick={() => setP(i)} className={button}>
            {x}
          </button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1" role="group" aria-label="Rank">
        <span className="mr-1">Rank:</span>
        {RANKS.map((x) => (
          <button key={x} type="button" aria-pressed={x === rank} onClick={() => setRank(x)} className={`${button} tabular-nums`}>
            {x}
          </button>
        ))}
      </div>
      <div role="status" data-testid="lora-calculator" className="mt-4 tabular-nums">
        <p className="m-0 text-lg font-semibold">LoRA trains {big(added)} weights</p>
        <p className="m-0 mt-1">
          That is {((100 * added) / total).toFixed(added / total < 0.001 ? 3 : 2)}% of {big(total)}. The file to store: {size(added * 2)}, against {size(total * 2)} for a full copy.
        </p>
      </div>
      <p className="m-0 mt-4 font-medium">Memory for training</p>
      <ul className="m-0 mt-2 list-none space-y-2 p-0">
        {needs.map((x) => (
          <li key={x.id} data-method={x.id}>
            <div className="flex flex-wrap justify-between gap-x-3 tabular-nums">
              <span>{x.label}</span>
              <span>
                {size(x.bytes)} <span className="text-fd-muted-foreground">({card(x.bytes) ? `fits a ${card(x.bytes)} GB card` : 'needs several cards'})</span>
              </span>
            </div>
            <div className="mt-1 h-2.5 rounded bg-fd-muted" aria-hidden="true">
              <div className="h-full rounded" style={{ width: `${Math.max(0.5, (100 * x.bytes) / most)}%`, background: x.color }} />
            </div>
          </li>
        ))}
      </ul>
      <p className="m-0 mt-3 text-xs text-fd-muted-foreground">
        Counts weights, gradients and the two values that Adam stores for each trained weight. The working memory for texts comes on top and grows with their length and number. Card sizes leave 15% free for it, which is enough only for small batches.
      </p>
    </figure>
  );
}
