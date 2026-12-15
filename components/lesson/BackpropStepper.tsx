'use client';

import { useId, useMemo, useState } from 'react';
import { neuronGraph, numericalGrad, reuseGraph, type Graph, type Value } from '@/lib/autograd';

type Which = 'neuron' | 'reuse';

// fixed positions (in a 640 x 250 box) for each node label
const LAYOUT: Record<Which, Record<string, [number, number]>> = {
  neuron: {
    x1: [55, 28], w1: [55, 88], x2: [55, 160], w2: [55, 220],
    'x1·w1': [200, 58], 'x2·w2': [200, 190], s: [340, 124], b: [340, 218], n: [470, 170], o: [590, 170],
  },
  reuse: { a: [70, 70], b: [70, 190], d: [260, 70], e: [260, 190], f: [450, 130] },
};

const fmt = (v: number) => (Math.abs(v) < 1e-12 ? '0' : String(parseFloat(v.toFixed(4))));

function build(which: Which): Graph {
  return which === 'neuron' ? neuronGraph() : reuseGraph();
}

/** Replays the first k steps of the backward pass, in reverse topological order. */
function replay(which: Which, k: number, accumulate: boolean) {
  const g = build(which);
  const order = [...g.nodes].reverse();
  order.forEach((v) => (v.grad = 0));
  g.output.grad = 1;
  for (let i = 0; i < k; i++) order[i].backwardStep(accumulate);
  return { g, order };
}

function explain(v: Value, accumulate: boolean): string {
  if (v.parents.length === 0) return `${v.label} is an input, so there is nothing further to pass back.`;
  const verb = accumulate ? 'adds' : 'sets';
  if (v.op === 'tanh') {
    const local = 1 - v.data * v.data;
    return `${v.label} = tanh(${v.parents[0].label}). Local derivative 1 − ${v.label}² = ${fmt(local)}. Chain rule: it ${verb} ${fmt(local)} × ${fmt(v.grad)} = ${fmt(local * v.grad)} to ${v.parents[0].label}.grad.`;
  }
  const [a, b] = v.parents;
  if (v.op === '+') return `${v.label} = ${a.label} + ${b.label}. Addition passes the gradient through unchanged: it ${verb} ${fmt(v.grad)} to ${a.label}.grad and to ${b.label}.grad.`;
  return `${v.label} = ${a.label} × ${b.label}. Each input gets the other input's value times ${v.label}.grad: it ${verb} ${fmt(b.data)} × ${fmt(v.grad)} = ${fmt(b.data * v.grad)} to ${a.label}.grad and ${fmt(a.data)} × ${fmt(v.grad)} = ${fmt(a.data * v.grad)} to ${b.label}.grad.`;
}

export function BackpropStepper() {
  const id = useId();
  const [which, setWhich] = useState<Which>('neuron');
  const [accumulate, setAccumulate] = useState(true);
  const [k, setK] = useState(0);
  const { g, order } = useMemo(() => replay(which, k, accumulate), [which, k, accumulate]);
  const total = order.length;
  const done = k >= total;
  const pos = LAYOUT[which];
  const touched = new Set(order.slice(0, k).flatMap((v) => [v, ...v.parents]));
  touched.add(g.output);
  const current = k > 0 ? order[k - 1] : null;
  const truth = useMemo(() => {
    const t = replay(which, build(which).nodes.length, true).g;
    return Object.fromEntries(t.leaves.map((l) => [l.label, l.grad]));
  }, [which]);

  const reset = (w = which, acc = accumulate) => {
    setWhich(w);
    setAccumulate(acc);
    setK(0);
  };

  let note: string;
  if (k === 0) note = `Forward pass done: ${g.output.label} = ${fmt(g.output.data)}. The backward pass starts by setting ${g.output.label}.grad = 1, then visits nodes from the output back to the inputs (reverse topological order).`;
  else if (current) note = explain(current, accumulate);
  else note = '';
  if (done) {
    const wrong = g.leaves.filter((l) => Math.abs(l.grad - truth[l.label]) > 1e-9);
    note += wrong.length
      ? ` Done, but wrong: ${wrong.map((l) => `${l.label}.grad is ${fmt(l.grad)}, should be ${fmt(truth[l.label])}`).join('; ')}. A node used in two places must add up the gradient from both uses; overwriting keeps only the last one.`
      : ' Done. Every input now holds ∂output/∂input, and they match the numerical check in the table.';
  }

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">Step through the backward pass one node at a time. Each box shows a value (top) and its gradient (bottom).</p>
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
        <div className="flex flex-wrap gap-4" role="radiogroup" aria-label="Graph">
          <label className="flex items-center gap-2">
            <input type="radio" name={`${id}-g`} checked={which === 'neuron'} onChange={() => reset('neuron')} className="accent-fd-primary" />
            Neuron: tanh(x1·w1 + x2·w2 + b)
          </label>
          <label className="flex items-center gap-2">
            <input type="radio" name={`${id}-g`} checked={which === 'reuse'} onChange={() => reset('reuse')} className="accent-fd-primary" />
            Value used twice: f = (a·b)(a + b)
          </label>
        </div>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={accumulate} onChange={(e) => reset(which, e.currentTarget.checked)} className="accent-fd-primary" />
          Add up gradients (+=)
        </label>
      </div>
      <div className="mt-2 flex flex-wrap gap-2 text-sm">
        <button type="button" onClick={() => setK((s) => Math.min(total, s + 1))} disabled={done} className="rounded border border-fd-border px-3 py-1 hover:bg-fd-accent disabled:opacity-50">
          Backward one node
        </button>
        <button type="button" onClick={() => setK(total)} disabled={done} className="rounded border border-fd-border px-3 py-1 hover:bg-fd-accent disabled:opacity-50">
          Run the whole backward pass
        </button>
        <button type="button" onClick={() => setK(0)} className="rounded border border-fd-border px-3 py-1 hover:bg-fd-accent">
          Reset
        </button>
      </div>

      <svg viewBox="0 0 640 250" role="img" aria-label="Computation graph with values and gradients" className="mt-3 w-full rounded border border-fd-border bg-fd-background">
        {g.nodes.flatMap((v) =>
          v.parents.map((p, j) => {
            const [x1, y1] = pos[p.label];
            const [x2, y2] = pos[v.label];
            return <line key={`${v.label}-${p.label}-${j}`} x1={x1 + 42} y1={y1} x2={x2 - 42} y2={y2} stroke="var(--color-fd-muted-foreground)" strokeWidth={1.2} markerEnd={`url(#${id}-arrow)`} />;
          }),
        )}
        <defs>
          <marker id={`${id}-arrow`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill="var(--color-fd-muted-foreground)" />
          </marker>
        </defs>
        {g.nodes.map((v) => {
          const [x, y] = pos[v.label];
          const isCur = current === v;
          return (
            <g key={v.label}>
              <rect x={x - 42} y={y - 22} width={84} height={44} rx={6} fill="var(--color-fd-card)" stroke={isCur ? 'var(--color-fd-primary)' : 'var(--color-fd-border)'} strokeWidth={isCur ? 2.5 : 1} />
              <text x={x} y={y - 7} textAnchor="middle" fontSize={11} fill="var(--color-fd-foreground)">
                {v.label}{v.op ? ` (${v.op})` : ''} = {fmt(v.data)}
              </text>
              <text x={x} y={y + 13} textAnchor="middle" fontSize={11} fill={touched.has(v) ? 'var(--color-fd-primary)' : 'var(--color-fd-muted-foreground)'}>
                grad {touched.has(v) ? fmt(v.grad) : '–'}
              </text>
            </g>
          );
        })}
      </svg>

      <table className="mt-3 w-full text-left text-sm [&_td]:pr-3 [&_th]:pr-3" data-testid="leaves">
        <thead>
          <tr className="text-xs text-fd-muted-foreground">
            <th className="font-normal">Input</th>
            <th className="font-normal">Value</th>
            <th className="font-normal">Backprop gradient</th>
            <th className="font-normal">Numerical check (nudge by ±0.000001)</th>
          </tr>
        </thead>
        <tbody className="font-mono tabular-nums">
          {g.leaves.map((l) => (
            <tr key={l.label}>
              <td className="font-sans">{l.label}</td>
              <td>{fmt(l.data)}</td>
              <td data-testid={`grad-${l.label}`}>{done ? fmt(l.grad) : '–'}</td>
              <td>{fmt(numericalGrad(g, l.label))}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <figcaption role="status" aria-live="polite" className="mt-3 text-sm">
        <span className="font-mono text-xs tabular-nums">Step {k} of {total}. </span>
        {note}
      </figcaption>
    </figure>
  );
}
