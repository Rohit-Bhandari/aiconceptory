'use client';

import { useId, useState } from 'react';
import { tinyGraph, type Inputs, type NodeName } from '@/lib/tiny-graph';

const NODES: { name: NodeName; label: string }[] = [
  { name: 'w', label: 'input' },
  { name: 'x', label: 'input' },
  { name: 'p', label: 'p = w × x' },
  { name: 'b', label: 'input' },
  { name: 'q', label: 'q = p + b' },
  { name: 'y', label: 'target' },
  { name: 'r', label: 'r = q − y' },
  { name: 'L', label: 'L = r²' },
];

const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2));

export function GradientStepper() {
  const id = useId();
  const [inputs, setInputs] = useState<Inputs>({ w: 3, x: 2, b: 1, y: 5 });
  const [shown, setShown] = useState(0); // how many backward steps are revealed
  const graph = tinyGraph(inputs);
  const total = graph.steps.length;
  const revealed = new Set(graph.steps.slice(0, shown).flatMap((s) => s.nodes));
  const current = new Set(shown > 0 ? graph.steps[shown - 1].nodes : []);

  const setInput = (key: keyof Inputs, raw: string) => {
    const value = Number(raw);
    if (raw.trim() === '' || !Number.isFinite(value)) return;
    setInputs((prev) => ({ ...prev, [key]: value }));
    setShown(0);
  };

  let message: string;
  if (shown === 0) message = 'The forward pass is done. Press Backward step to apply the chain rule, starting from the loss.';
  else if (shown < total) message = graph.steps[shown - 1].rule;
  else
    message = `${graph.steps[total - 1].rule} Done. These are the numbers PyTorch would store in w.grad, x.grad, b.grad and y.grad.`;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">
        One squared error, <span className="font-mono">L = (w × x + b − y)²</span>, as a chain of small operations.
      </p>
      <div className="mt-3 flex flex-wrap gap-3">
        {(['w', 'x', 'b', 'y'] as const).map((k) => (
          <div key={k} className="w-20">
            <label htmlFor={`${id}-${k}`} className="block font-mono text-sm font-medium">
              {k}
            </label>
            <input
              id={`${id}-${k}`}
              type="number"
              step="0.5"
              defaultValue={inputs[k]}
              onChange={(e) => setInput(k, e.currentTarget.value)}
              className="mt-1 block w-full rounded-md border border-fd-border bg-fd-background px-2 py-1.5 font-mono text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring"
            />
          </div>
        ))}
      </div>

      <ol className="m-0 mt-4 grid list-none grid-cols-2 gap-2 p-0 sm:grid-cols-4">
        {NODES.map(({ name, label }) => (
          <li
            key={name}
            className={`rounded-md border px-3 py-2 ${
              current.has(name) ? 'border-fd-foreground bg-fd-accent' : 'border-fd-foreground/25'
            }`}
          >
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-mono text-base font-semibold">{name}</span>
              <span className="text-xs text-fd-muted-foreground">{label}</span>
            </div>
            <div className="mt-1 font-mono text-sm tabular-nums">
              value <span data-testid={`value-${name}`}>{fmt(graph.values[name])}</span>
            </div>
            <div className="font-mono text-sm tabular-nums">
              grad{' '}
              <span data-testid={`grad-${name}`} className={revealed.has(name) ? 'font-semibold' : 'text-fd-muted-foreground'}>
                {revealed.has(name) ? fmt(graph.grads[name]) : '?'}
              </span>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setShown((s) => Math.min(s + 1, total))}
          disabled={shown >= total}
          className="rounded-md border border-fd-foreground/80 px-3.5 py-2 text-sm font-medium hover:bg-fd-accent disabled:cursor-default disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring"
        >
          Backward step
        </button>
        <button
          type="button"
          onClick={() => setShown(total)}
          className="rounded-md px-3 py-2 text-sm text-fd-muted-foreground hover:text-fd-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring"
        >
          Show all
        </button>
        <button
          type="button"
          onClick={() => setShown(0)}
          className="rounded-md px-3 py-2 text-sm text-fd-muted-foreground hover:text-fd-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring"
        >
          Reset
        </button>
      </div>

      <figcaption role="status" aria-live="polite" className="mt-3 min-h-[3em] text-sm">
        <span className="text-fd-muted-foreground">
          Step {shown} of {total}:{' '}
        </span>
        {message}
      </figcaption>
    </figure>
  );
}
