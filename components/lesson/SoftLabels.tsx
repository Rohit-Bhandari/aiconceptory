'use client';

import { useState } from 'react';
import data from '@/lib/data/soft-labels.json';

export function softmax(logits: number[], temperature: number): number[] {
  const z = logits.map((l) => l / temperature);
  const max = Math.max(...z);
  const e = z.map((v) => Math.exp(v - max));
  const sum = e.reduce((a, b) => a + b, 0);
  return e.map((v) => v / sum);
}

const TEMPERATURES = [1, 3, 6, 10] as const;
const [MAIN, THREE] = ['#2563eb', '#ea580c'];
const percent = (p: number) => (p < 0.0005 ? '0%' : p < 0.1 ? `${(100 * p).toFixed(1)}%` : `${Math.round(100 * p)}%`);

export function SoftLabels() {
  const [d, setD] = useState(0);
  const [t, setT] = useState<(typeof TEMPERATURES)[number]>(1);
  const { digit, pixels, logits } = data.digits[d];
  const p = softmax(logits, t);
  const [threes, all] = data.hidden[String(t) as '1' | '3' | '6' | '10'];
  const button = 'rounded border border-fd-border px-2 py-0.5 hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0">What the teacher says about one picture. The student learns from these numbers.</p>
      <div className="mt-3 flex flex-wrap items-center gap-1" role="group" aria-label="Picture">
        <span className="mr-1">Picture of:</span>
        {data.digits.map((x, i) => (
          <button key={x.digit} type="button" aria-pressed={i === d} onClick={() => setD(i)} className={`${button} tabular-nums`}>
            {x.digit}
          </button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1" role="group" aria-label="Temperature">
        <span className="mr-1">Temperature:</span>
        {TEMPERATURES.map((x) => (
          <button key={x} type="button" aria-pressed={x === t} onClick={() => setT(x)} className={`${button} tabular-nums`}>
            {x}
          </button>
        ))}
      </div>
      <div className="mt-4 grid items-center gap-4 sm:grid-cols-[120px_1fr]">
        <svg viewBox="0 0 8 8" className="mx-auto h-28 w-28 rounded border border-fd-border" role="img" aria-label={`Handwritten ${digit}`} shapeRendering="crispEdges">
          <rect width={8} height={8} fill="#fff" />
          {pixels.map((v, i) => (v > 0 ? <rect key={i} x={i % 8} y={Math.floor(i / 8)} width={1} height={1} fill="#111" fillOpacity={v / 16} /> : null))}
        </svg>
        <ul className="m-0 grid list-none gap-1 p-0" aria-label="Probabilities">
          {p.map((v, i) => (
            <li key={i} className="flex items-center gap-2 tabular-nums">
              <span className={`w-3 ${i === 3 ? 'font-semibold' : ''}`}>{i}</span>
              <span className="h-3 flex-1 rounded bg-fd-muted" aria-hidden="true">
                <span className="block h-full rounded" style={{ width: `${100 * v}%`, background: i === 3 ? THREE : MAIN }} />
              </span>
              <span className="w-12 text-right">{percent(v)}</span>
            </li>
          ))}
        </ul>
      </div>
      <div role="status" data-testid="soft-labels" className="mt-4 tabular-nums">
        <p className="m-0 text-lg font-semibold">
          The student has never seen a 3. It recognises {threes}% of them.
        </p>
        <p className="m-0 mt-1">
          Trained at temperature {t}: {all}% of all digits right. With plain labels instead of the teacher: {data.hidden.labels[0]}% of the 3s.
        </p>
      </div>
      <p className="m-0 mt-3 text-xs text-fd-muted-foreground">
        Real numbers from the notebook, averaged over four students. All pictures of a 3 (orange) were removed from the student&apos;s training. Afterwards, its tendency to answer &quot;3&quot; was raised until 10% of its answers were 3.
      </p>
    </figure>
  );
}
