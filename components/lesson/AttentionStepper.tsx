'use client';

import { useState } from 'react';
import { attention } from '@/lib/attention';
import { NumberField } from './NumberField';

const BLUE = '#2563eb';
const TOKENS = ['fluffy', 'blue', 'creature', 'sleeps'];
const Q0 = [
  [0, 0],
  [0, 0],
  [3, 0],
  [0, 3],
];
const K0 = [
  [2, 0],
  [2, 0],
  [0, 2],
  [0, 0],
];
const V0 = [
  [4, 0],
  [0, 4],
  [1, 1],
  [0, 0],
];
const fmt = (x: number) => (x === -Infinity ? '−∞' : (Math.abs(x) < 0.005 ? 0 : x).toFixed(2).replace('-', '−'));

export function AttentionStepper() {
  const [q, setQ] = useState(Q0);
  const [k, setK] = useState(K0);
  const [v, setV] = useState(V0);
  const [row, setRow] = useState(2);
  const [scale, setScale] = useState(true);
  const [causal, setCausal] = useState(false);
  const r = attention(q, k, v, { scale, causal });
  const w = r.weights[row];
  const best = w.indexOf(Math.max(...w));
  const flat = Math.max(...w) - Math.min(...w.filter((_, j) => !causal || j <= row)) < 0.02;
  const same = [q, k, v].every((m, i) => JSON.stringify(m) === JSON.stringify([Q0, K0, V0][i]));
  const set = (m: number[][], f: (x: number[][]) => void, i: number, d: number) => (x: number) =>
    f(m.map((old, a) => (a === i ? old.map((y, b) => (b === d ? x : y)) : old)));

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">
        One attention head on four tokens. The numbers are made up so you can read them: the first number of a query asks for adjectives, the second asks for
        nouns, and keys answer in the same order. Values carry (softness, blueness). Pick a token and follow its row, or change any number.
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        <span role="group" aria-label="Token that is looking" className="flex flex-wrap items-center gap-1">
          <span>Looking:</span>
          {TOKENS.map((t, i) => (
            <button
              key={t}
              type="button"
              aria-pressed={row === i}
              onClick={() => setRow(i)}
              className="rounded border border-fd-border px-2 py-0.5 hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold"
            >
              {t}
            </button>
          ))}
        </span>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={scale} onChange={(e) => setScale(e.currentTarget.checked)} className="accent-fd-primary" />
          Divide by √2 (√d_k)
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={causal} onChange={(e) => setCausal(e.currentTarget.checked)} className="accent-fd-primary" />
          Causal mask
        </label>
        <button
          type="button"
          disabled={same}
          onClick={() => {
            setQ(Q0);
            setK(K0);
            setV(V0);
          }}
          className="rounded border border-fd-border px-2 py-0.5 hover:bg-fd-accent disabled:opacity-50"
        >
          Reset numbers
        </button>
      </div>

      <div className="mt-3 flex max-w-xs items-center gap-2 text-sm">
        <span className="shrink-0">Query of {TOKENS[row]}</span>
        {[0, 1].map((d) => (
          <NumberField key={`${row}-${d}`} label={`Query number ${d + 1}`} value={q[row][d]} onChange={set(q, setQ, row, d)} step={1} min={-20} max={20} className="!px-1.5 !py-1" />
        ))}
      </div>

      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[34rem] text-left text-sm tabular-nums">
          <thead>
            <tr className="text-xs text-fd-muted-foreground">
              <th className="py-1 pr-2 font-medium">Token</th>
              <th className="py-1 pr-2 font-medium">Key</th>
              <th className="py-1 pr-2 font-medium">Query · key</th>
              <th className="py-1 pr-2 font-medium">{scale ? '÷ √2' : 'Not scaled'}{causal ? ', masked' : ''}</th>
              <th className="py-1 pr-2 font-medium">Softmax weight</th>
              <th className="py-1 font-medium">Value</th>
            </tr>
          </thead>
          <tbody>
            {TOKENS.map((t, j) => (
              <tr key={t} className="border-t border-fd-border">
                <td className="py-1 pr-2">{t}</td>
                <td className="py-1 pr-2">
                  <span className="flex gap-1">
                    {[0, 1].map((d) => (
                      <NumberField key={d} label={`Key of ${t}, number ${d + 1}`} value={k[j][d]} onChange={set(k, setK, j, d)} step={1} min={-20} max={20} className="!w-14 !px-1.5 !py-0.5 !text-xs" />
                    ))}
                  </span>
                </td>
                <td className="py-1 pr-2">{fmt(r.raw[row][j])}</td>
                <td className="py-1 pr-2">{fmt(r.scores[row][j])}</td>
                <td className="py-1 pr-2">
                  <span className="flex items-center gap-2">
                    <span className="inline-block h-2.5 rounded-sm" style={{ width: w[j] * 70, background: BLUE }} />
                    <span data-testid={`weight-${j}`}>{w[j].toFixed(3)}</span>
                  </span>
                </td>
                <td className="py-1">
                  <span className="flex gap-1">
                    {[0, 1].map((d) => (
                      <NumberField key={d} label={`Value of ${t}, number ${d + 1}`} value={v[j][d]} onChange={set(v, setV, j, d)} step={1} min={-20} max={20} className="!w-14 !px-1.5 !py-0.5 !text-xs" />
                    ))}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="m-0 mt-3 text-sm tabular-nums">
        Output for {TOKENS[row]} = weighted sum of the values ={' '}
        <strong data-testid="output">
          ({r.output[row].map(fmt).join(', ')})
        </strong>
      </p>
      <p role="status" className="m-0 mt-1 text-sm">
        {causal && row === 0
          ? 'The first token can only look at itself, so its weight is 1.'
          : flat
            ? `${TOKENS[row]} asks for nothing in particular, so it averages every token it may look at.`
            : `${TOKENS[row]} attends most to ${same && row === 2 ? 'fluffy and blue, and its output picks up softness and blueness' : TOKENS[best]}.`}
        {causal && row < 3 ? ' Later tokens are set to −∞, so their weight is exactly 0.' : ''}
      </p>
      <div className="mt-3 text-sm">
        <p className="m-0 text-xs text-fd-muted-foreground">All four rows at once: the attention pattern (row looks at column, each row adds up to 1).</p>
        <svg viewBox="0 0 250 150" className="mt-1 h-auto w-full max-w-xs" role="img" aria-label="Attention weights of all four tokens">
          {TOKENS.map((t, i) => (
            <g key={t}>
              <text x={66} y={40 + i * 28} textAnchor="end" fontSize={11} fill="currentColor" fontWeight={i === row ? 700 : 400}>
                {t}
              </text>
              <text x={93 + i * 45} y={14} textAnchor="middle" fontSize={11} fill="currentColor">
                {t}
              </text>
              {r.weights[i].map((x, j) => (
                <g key={j}>
                  <rect x={72 + j * 45} y={22 + i * 28} width={43} height={26} fill={BLUE} opacity={0.04 + 0.8 * x} />
                  <text x={93 + j * 45} y={39 + i * 28} textAnchor="middle" fontSize={11} fill={x > 0.55 ? '#fff' : 'currentColor'}>
                    {x.toFixed(2)}
                  </text>
                </g>
              ))}
            </g>
          ))}
        </svg>
      </div>
    </figure>
  );
}
