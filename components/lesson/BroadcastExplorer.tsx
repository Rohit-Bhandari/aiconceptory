'use client';

import { useId, useState } from 'react';
import { broadcast, formatShape, parseShape, type Row } from '@/lib/broadcast';

const EXAMPLES: { a: string; b: string; note: string }[] = [
  { a: '3, 4', b: '4', note: 'a row added to every row' },
  { a: '3, 4', b: '3', note: 'a common mistake' },
  { a: '3, 1', b: '1, 4', note: 'a column meets a row' },
  { a: '5, 1, 3', b: '1, 4, 3', note: 'every pair of points' },
  { a: '2, 3', b: '', note: 'one number applied everywhere' },
];

const ORDINAL = ['Rightmost', 'Second from the right', 'Third from the right', 'Fourth from the right', 'Fifth from the right', 'Sixth from the right'];

function explain(row: Row): string {
  switch (row.rule) {
    case 'same':
      return `${row.a} and ${row.b} are equal, so the result is ${row.result}.`;
    case 'a-is-1':
      return `a has 1, so it is stretched to ${row.b}.`;
    case 'b-is-1':
      return `b has 1, so it is stretched to ${row.a}.`;
    case 'a-missing':
      return `a has no dimension here, so it counts as 1 and is stretched to ${row.b}.`;
    case 'b-missing':
      return `b has no dimension here, so it counts as 1 and is stretched to ${row.a}.`;
    case 'clash':
      return `${row.a} and ${row.b} differ and neither is 1, so NumPy stops with an error.`;
  }
}

function label(text: string): string {
  const shape = parseShape(text);
  return shape ? (shape.length === 0 ? 'a single number' : formatShape(shape)) : text;
}

function Cell({ value, stretched, clash }: { value: number | null; stretched: boolean; clash: boolean }) {
  return (
    <td
      className={`border border-fd-foreground/25 px-3 py-1.5 text-right font-mono tabular-nums ${
        clash ? 'border-2 border-dashed border-fd-foreground font-semibold' : ''
      } ${stretched ? 'text-fd-muted-foreground' : ''}`}
    >
      {value === null ? <span className="text-fd-muted-foreground">·</span> : value}
      {stretched ? <span className="sr-only"> (stretched)</span> : null}
    </td>
  );
}

export function BroadcastExplorer() {
  const id = useId();
  const [a, setA] = useState('3, 4');
  const [b, setB] = useState('4');
  const shapeA = parseShape(a);
  const shapeB = parseShape(b);
  const valid = shapeA !== null && shapeB !== null;
  const res = valid ? broadcast(shapeA, shapeB) : null;
  const count = res?.ok ? res.shape!.reduce((p, n) => p * n, 1) : 0;

  const input = (which: 'a' | 'b', value: string, set: (v: string) => void, ok: boolean) => (
    <div className="min-w-[9rem] flex-1">
      <label htmlFor={`${id}-${which}`} className="text-sm font-medium">
        Shape of {which}
      </label>
      <input
        id={`${id}-${which}`}
        value={value}
        onChange={(e) => set(e.currentTarget.value)}
        aria-invalid={!ok}
        aria-describedby={`${id}-hint`}
        spellCheck={false}
        autoComplete="off"
        placeholder="empty means a single number"
        className="mt-1 block w-full rounded-md border border-fd-border bg-fd-background px-3 py-2 font-mono text-sm aria-[invalid=true]:border-fd-foreground aria-[invalid=true]:border-dashed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring"
      />
    </div>
  );

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <div className="flex flex-wrap gap-4">
        {input('a', a, setA, shapeA !== null)}
        {input('b', b, setB, shapeB !== null)}
      </div>
      <p id={`${id}-hint`} className="m-0 mt-2 text-xs text-fd-muted-foreground">
        Type each shape as numbers separated by commas, for example 3, 4. Leave a box empty for a single number.
      </p>

      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Examples">
        {EXAMPLES.map((ex) => (
          <button
            key={`${ex.a}|${ex.b}`}
            type="button"
            onClick={() => {
              setA(ex.a);
              setB(ex.b);
            }}
            className="rounded-md border border-fd-border px-2.5 py-1 text-xs hover:bg-fd-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring"
          >
            <span className="font-mono">
              {label(ex.a)} and {label(ex.b)}
            </span>
            <span className="text-fd-muted-foreground">: {ex.note}</span>
          </button>
        ))}
      </div>

      {res ? (
        <div className="mt-4 overflow-x-auto">
          <table className="border-collapse text-sm">
            <caption className="sr-only">Shapes lined up from the right</caption>
            <tbody>
              {(['a', 'b'] as const).map((which) => (
                <tr key={which}>
                  <th scope="row" className="pr-3 text-left font-medium">
                    {which}
                  </th>
                  {res.rows.map((row, i) => (
                    <Cell
                      key={i}
                      value={row[which]}
                      stretched={row.rule === `${which}-is-1` || row.rule === `${which}-missing`}
                      clash={row.rule === 'clash'}
                    />
                  ))}
                </tr>
              ))}
              <tr>
                <th scope="row" className="pr-3 text-left font-medium">
                  result
                </th>
                {res.rows.map((row, i) => (
                  <td key={i} className="border border-fd-foreground/25 px-3 py-1.5 text-right font-mono font-semibold tabular-nums">
                    {row.result ?? '✕'}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
          <ol className="m-0 mt-3 list-none space-y-1 p-0 text-sm">
            {[...res.rows].reverse().map((row, i) => (
              <li key={i}>
                <span className="text-fd-muted-foreground">{ORDINAL[i]}: </span>
                {explain(row)}
              </li>
            ))}
          </ol>
        </div>
      ) : null}

      <figcaption role="status" aria-live="polite" className="mt-3 text-sm">
        {!valid ? (
          'Write each shape as whole numbers separated by commas, for example 3, 4.'
        ) : res!.ok ? (
          <>
            Result shape <span className="font-mono font-semibold">{formatShape(res!.shape!)}</span>, {count.toLocaleString('en')}{' '}
            {count === 1 ? 'number' : 'numbers'}. NumPy stretches by reusing values, without copying them.
          </>
        ) : (
          <>
            <span className="font-mono">ValueError: {res!.message}</span>
          </>
        )}
      </figcaption>
    </figure>
  );
}
