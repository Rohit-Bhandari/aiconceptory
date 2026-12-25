'use client';

import { useState } from 'react';
import data from '@/lib/data/graph-walk.json';
import { COLUMNS, directed, walk } from '@/lib/graph-walk';

const X = [2, 96, 190, 286];
const WIDTH = [76, 76, 78, 52];
const y = (col: number, name: string) => 22 + COLUMNS[col].indexOf(name) * (col === 0 ? 36 : 30);
const HEADS = ['Port or group', 'Company', 'Part', 'Bike'];
const BLUE = '#2563eb';
const button = 'rounded border border-fd-border px-2 py-0.5 hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';

export function GraphWalk() {
  const [start, setStart] = useState(0);
  const [steps, setSteps] = useState(3);
  const [missing, setMissing] = useState(false);
  const { name, question, similar } = data.starts[start];
  const links = data.links.filter((l) => !(missing && l.a === 'Oru Motors' && l.b === 'Veldt'));
  const { reached, used, notes } = walk(links, name, steps);
  const on = new Set(reached.flat());
  const needed = walk(data.links, name, 3).notes;
  const found = similar.filter((n) => needed.includes(n)).length;
  const last = reached[reached.length - 1];
  const at = (n: string) => COLUMNS.findIndex((c) => c.includes(n));

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <div className="flex flex-wrap gap-1" role="group" aria-label="Start">
        {data.starts.map((s, i) => (
          <button key={s.name} type="button" aria-pressed={i === start} onClick={() => setStart(i)} className={button}>
            {s.name}
          </button>
        ))}
      </div>
      <p className="m-0 mt-3 font-medium">{question}</p>
      <div className="mt-3 flex flex-wrap items-center gap-1" role="group" aria-label="Steps">
        <span className="mr-1">Steps:</span>
        {[0, 1, 2, 3].map((s) => (
          <button key={s} type="button" aria-pressed={s === steps} onClick={() => setSteps(s)} className={`${button} tabular-nums`}>
            {s}
          </button>
        ))}
      </div>
      <label className="mt-3 flex items-start gap-2">
        <input type="checkbox" checked={missing} onChange={(e) => setMissing(e.currentTarget.checked)} className="mt-1 accent-fd-primary" />
        <span>The model has overlooked one fact: Oru Motors ships through Veldt</span>
      </label>
      <svg viewBox="0 0 342 206" className="mt-3 w-full" role="img" aria-label={`Graph of ports, companies, parts and bikes. Reached: ${last.join(', ') || 'nothing'}`}>
        {HEADS.map((h, i) => (
          <text key={h} x={X[i] + WIDTH[i] / 2} y={8} textAnchor="middle" fontSize={8.5} className="fill-fd-muted-foreground">
            {h}
          </text>
        ))}
        {directed(links).map((l) => {
          const active = used.some((u) => u.from === l.from && u.to === l.to);
          const [a, b] = [at(l.from), at(l.to)];
          return <line key={l.from + l.to} x1={X[a] + WIDTH[a]} y1={y(a, l.from) + 9} x2={X[b]} y2={y(b, l.to) + 9} stroke={active ? BLUE : 'currentColor'} strokeOpacity={active ? 1 : 0.18} strokeWidth={active ? 2 : 1} />;
        })}
        {COLUMNS.flatMap((names, col) =>
          names.map((n) => (
            <g key={n}>
              <rect x={X[col]} y={y(col, n)} width={WIDTH[col]} height={18} rx={4} className={on.has(n) ? '' : 'fill-fd-card stroke-fd-border'} fill={on.has(n) ? BLUE : undefined} />
              <text x={X[col] + WIDTH[col] / 2} y={y(col, n) + 12} textAnchor="middle" fontSize={9.5} className={on.has(n) ? '' : 'fill-fd-foreground'} fill={on.has(n) ? '#fff' : undefined}>
                {n}
              </text>
            </g>
          )),
        )}
      </svg>
      <div role="status" data-testid="graph-walk" className="mt-3 space-y-1">
        <p className="m-0">
          After {steps} {steps === 1 ? 'step' : 'steps'}: <strong>{last.join(', ') || 'nothing'}</strong>.
          {steps === 3 && missing && start === 0 && ' Two bikes are missing, and nothing warns you.'}
        </p>
        <p className="m-0">
          The complete answer needs {needed.length} notes. The {similar.length} notes that are most similar to the question contain {found} of them.
        </p>
      </div>
      {steps === 3 && (
        <details className="mt-2">
          <summary className="cursor-pointer">Notes on the way ({notes.length})</summary>
          <ul className="m-0 mt-1 list-disc space-y-1 pl-5 text-xs leading-5">
            {notes.map((n) => (
              <li key={n}>{data.notes[n]}</li>
            ))}
          </ul>
        </details>
      )}
      <p className="m-0 mt-3 text-xs text-fd-muted-foreground">The made-up company from the notebook. The 5 most similar notes come from a real vector search.</p>
    </figure>
  );
}
