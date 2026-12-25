'use client';

import { useState } from 'react';
import raw from '@/lib/data/fusion.json';
import { fuse, type FusionCase } from '@/lib/fusion';

const CASES = raw as FusionCase[];
const button = 'rounded border border-fd-border px-2 py-0.5 tabular-nums hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';

function Choice<T extends string | number>({ label, options, value, onChange }: { label: string; options: { value: T; text: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="mt-3 flex flex-wrap items-center gap-1" role="group" aria-label={label}>
      <span className="mr-1">{label}:</span>
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)} className={button}>
          {o.text}
        </button>
      ))}
    </div>
  );
}

function List({ title, items, right, texts, extra, testId }: { title: string; items: number[]; right: number[]; texts: string[]; extra?: string[]; testId: string }) {
  return (
    <div className="min-w-0">
      <p className="m-0 font-semibold">{title}</p>
      <ol className="m-0 mt-2 list-none space-y-1 p-0 text-xs leading-5" data-testid={testId}>
        {items.slice(0, 5).map((id, i) => (
          <li key={id} className={`rounded border px-2 py-1 ${right.includes(id) ? 'border-2 border-green-700 dark:border-green-500' : 'border-fd-border'}`}>
            <span className="mr-1 tabular-nums text-fd-muted-foreground">{i + 1}.</span>
            {texts[id]}
            {right.includes(id) && <span className="ml-1 font-semibold text-green-700 dark:text-green-400">right</span>}
            {extra && <span className="block tabular-nums text-fd-muted-foreground">{extra[i]}</span>}
          </li>
        ))}
      </ol>
    </div>
  );
}

export function FusionExplorer() {
  const [which, setWhich] = useState(0);
  const [k, setK] = useState(60);
  const [weight, setWeight] = useState(1);
  const { question, texts, right, keyword, vector } = CASES[which];
  const fused = fuse(keyword, vector, k, weight);
  const id = right[0];
  const place = (list: number[]) => (list.includes(id) ? `place ${list.indexOf(id) + 1}` : 'not found');
  const sum = (f: (typeof fused)[number]) =>
    [f.keyword && `1/(${k}+${f.keyword})`, f.vector && `${weight}/(${k}+${f.vector})`].filter(Boolean).join(' + ') + ` = ${f.points.toFixed(4)}`;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <div className="flex flex-wrap gap-1" role="group" aria-label="Question">
        {CASES.map((c, i) => (
          <button key={c.label} type="button" aria-pressed={i === which} onClick={() => setWhich(i)} className={button}>
            {c.label}
          </button>
        ))}
      </div>
      <p className="m-0 mt-3 font-medium">{question}</p>
      <Choice label="k" value={k} onChange={setK} options={[1, 10, 60].map((v) => ({ value: v, text: String(v) }))} />
      <Choice label="Vector list counts" value={weight} onChange={setWeight} options={[{ value: 1, text: 'the same' }, { value: 2, text: 'double' }]} />
      <div role="status" data-testid="fusion" className="mt-3">
        The right text: keywords {place(keyword)}, vectors {place(vector)}, combined <strong>{place(fused.map((f) => f.id))}</strong>.
      </div>
      <div className="mt-4 grid gap-5 sm:grid-cols-2">
        <List title="Keyword search" items={keyword} right={right} texts={texts} testId="fusion-keyword" />
        <List title="Vector search" items={vector} right={right} texts={texts} testId="fusion-vector" />
      </div>
      <div className="mt-5">
        <List title="Combined with RRF" items={fused.map((f) => f.id)} extra={fused.map(sum)} right={right} texts={texts} testId="fusion-both" />
      </div>
      <p className="m-0 mt-3 text-xs text-fd-muted-foreground">Real results from the notebook, best 20 of each search, 5 shown. Texts are shortened. The shop with codes is made up; the other texts come from the NanoBEIR collections.</p>
    </figure>
  );
}
