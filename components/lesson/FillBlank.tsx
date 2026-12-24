'use client';

import { useState } from 'react';
import raw from '@/lib/data/fill-blank.json';

const BLUE = '#2563eb';
const VIOLET = '#7c3aed';

interface Item {
  left: string;
  right: string;
  bert: [string, number][];
  gpt2: [string, number][];
}
export const ITEMS = raw as unknown as Item[];

const NOTES = [
  'GPT-2 cannot see "cage" or "seeds", so it has no reason to think of a bird. BERT can.',
  'Only the word after the blank says what the doctor meant. BERT is nearly sure; for GPT-2, "stop" is one guess among many.',
  'Both put vehicles first, but only BERT knows about the station, so "train" moves to the top.',
  'BERT sees "and its largest city" and names a country. For GPT-2, "the capital of the..." is a fair way to go on: it predicts what comes next, not what fills a gap.',
  'Here the left side is enough, so both get it right.',
  'Both fail. The clue is there for BERT, but it takes reasoning (what stops you getting soaked?), and BERT-base settles for things people often leave at home.',
];

function Guesses({ title, note, items, color }: { title: string; note: string; items: [string, number][]; color: string }) {
  return (
    <div className="min-w-0">
      <p className="m-0 text-sm font-semibold">{title}</p>
      <p className="m-0 text-xs text-fd-muted-foreground">{note}</p>
      <ol className="m-0 mt-2 list-none space-y-1 p-0 text-sm tabular-nums">
        {items.map(([w, p]) => (
          <li key={w} className="flex items-center gap-2">
            <span className="w-20 truncate">{w}</span>
            <span className="h-2.5 min-w-0 flex-1">
              <span className="block h-full rounded-sm" style={{ width: `${Math.max(1, p)}%`, background: color }} />
            </span>
            <span className="w-12 text-right text-xs text-fd-muted-foreground">{p.toFixed(1)}%</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function FillBlank() {
  const [i, setI] = useState(0);
  const s = ITEMS[i];
  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <label className="flex min-w-0 flex-col gap-1 text-sm">
        <span>Same blank, two models. Pick a sentence:</span>
        <select value={i} onChange={(e) => setI(Number(e.currentTarget.value))} className="min-w-0 max-w-full rounded border border-fd-border bg-fd-background px-2 py-1">
          {ITEMS.map((x, j) => (
            <option key={x.left} value={j}>
              {x.left} ____ {x.right}
            </option>
          ))}
        </select>
      </label>
      <div className="mt-4 grid gap-5 sm:grid-cols-2">
        <Guesses title="BERT (encoder)" note={`Sees: ${s.left} [MASK] ${s.right}`} items={s.bert} color={BLUE} />
        <Guesses title="GPT-2 (decoder)" note={`Sees: ${s.left}`} items={s.gpt2} color={VIOLET} />
      </div>
      <p role="status" className="m-0 mt-3 text-sm">
        {NOTES[i]}
      </p>
      <p className="m-0 mt-1 text-xs text-fd-muted-foreground">Real probabilities from bert-base-uncased and gpt2 (small), top five whole words.</p>
    </figure>
  );
}
