'use client';

import { useState } from 'react';
import { CARD, perCard, RESERVED, sent, type Method } from '@/lib/whoholdswhat';

const METHODS: { id: Method; label: string }[] = [
  { id: 'ddp', label: 'DDP: everybody has everything' },
  { id: 'zero1', label: 'ZeRO 1: split the optimiser' },
  { id: 'zero2', label: 'ZeRO 2: and the gradients' },
  { id: 'zero3', label: 'ZeRO 3 / FSDP: and the weights' },
];
const SIZES = [1, 7, 32, 70];
const CARDS = [1, 2, 8, 64];
const gb = (x: number) => (x >= 10 ? Math.round(x).toString() : x.toFixed(1));

function Choice({ legend, name, options, value, onChange, unit }: { legend: string; name: string; options: number[]; value: number; onChange: (n: number) => void; unit: string }) {
  return (
    <fieldset className="m-0 border-0 p-0">
      <legend className="font-medium">{legend}</legend>
      <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs">
        {options.map((o) => (
          <label key={o} className="flex items-center gap-1.5">
            <input type="radio" name={name} checked={value === o} onChange={() => onChange(o)} />
            {o}
            {unit}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function WhoHoldsWhat() {
  const [method, setMethod] = useState<Method>('ddp');
  const [cards, setCards] = useState(8);
  const [size, setSize] = useState(7);
  const p = perCard(method, cards, size);
  const room = CARD - RESERVED;
  const scale = Math.max(p.total, room);
  const parts = [
    { name: 'Weights', value: p.weights, colour: 'bg-sky-600' },
    { name: 'Gradients', value: p.gradients, colour: 'bg-amber-600' },
    { name: 'Optimiser', value: p.optimiser, colour: 'bg-emerald-600' },
  ];

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <div className="grid gap-3">
        <Choice legend="Weights in the model" name="model-size" options={SIZES} value={size} onChange={setSize} unit=" billion" />
        <Choice legend="Graphics cards (80 GB each)" name="card-count" options={CARDS} value={cards} onChange={setCards} unit="" />
        <fieldset className="m-0 border-0 p-0">
          <legend className="font-medium">Who holds what?</legend>
          <div className="mt-1 space-y-1 text-xs">
            {METHODS.map((m) => (
              <label key={m.id} className="flex items-center gap-2">
                <input type="radio" name="share-method" checked={method === m.id} onChange={() => setMethod(m.id)} />
                {m.label}
              </label>
            ))}
          </div>
        </fieldset>
      </div>
      <p className="m-0 mt-4 text-xs text-fd-muted-foreground">On each card:</p>
      <div className="relative mt-1 h-6 w-full rounded bg-fd-muted" aria-hidden="true">
        <div className="flex h-full overflow-hidden rounded">
          {parts.map((x) => (
            <div key={x.name} className={x.colour} style={{ width: `${(100 * x.value) / scale}%` }} />
          ))}
        </div>
        <div className="absolute -top-1 h-8 border-r-2 border-dashed border-fd-foreground" style={{ left: `calc(${(100 * room) / scale}% - 2px)` }} />
      </div>
      <ul className="m-0 mt-2 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-xs">
        {parts.map((x) => (
          <li key={x.name} className="m-0 flex items-center gap-1.5 p-0">
            <span className={`inline-block size-2.5 rounded-sm ${x.colour}`} />
            {x.name} {gb(x.value)} GB
          </li>
        ))}
      </ul>
      <p data-testid="verdict" aria-live="polite" className={`m-0 mt-3 rounded border p-2 ${p.fits ? 'border-fd-border' : 'border-red-700 dark:border-red-400'}`}>
        <strong>
          {gb(p.total)} GB of {room}. {p.fits ? 'It fits.' : 'It does not fit.'}
        </strong>{' '}
        {cards === 1 ? 'With one card, there is nobody to share with.' : `Per step, each card sends ${gb(sent(method, cards, size))} GB to the others.`}
        {!p.fits && method === 'ddp' && cards > 1 ? ' More cards do not help here.' : ''}
      </p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">The dashed line is the space on one card. {RESERVED} GB are set aside for intermediate results. In reality, this depends on the length of the texts and the size of the batch.</p>
    </figure>
  );
}
