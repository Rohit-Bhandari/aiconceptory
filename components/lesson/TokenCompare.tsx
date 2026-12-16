'use client';

import { useState } from 'react';
import raw from '@/lib/data/token-compare.json';

export interface TokenData {
  texts: Record<string, string>;
  tokenizers: { id: string; label: string; vocab: number; tokens: Record<string, [number, string][]> }[];
  versions: Record<string, string>;
}

const BLUE = '#2563eb';
const VIOLET = '#7c3aed';

/** Shows spaces, new lines and the markers different tokenisers use, so the boundaries are visible. */
function visible(p: string): string {
  return p.replace(/ /g, '␣').replace(/\n/g, '↵');
}

export function TokenCompare({ data = raw as unknown as TokenData }: { data?: TokenData }) {
  const names = Object.keys(data.texts);
  const [text, setText] = useState(names[0]);
  const [shown, setShown] = useState(data.tokenizers[0].id);
  const chars = [...data.texts[text]].length;
  const tok = data.tokenizers.find((t) => t.id === shown)!;
  const fewest = Math.min(...data.tokenizers.map((t) => t.tokens[text].length));

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">
        The same text, split by six real tokenisers (computed with tiktoken {data.versions.tiktoken} and Hugging Face transformers{' '}
        {data.versions.transformers}). Pieces shown as &lt;E0&gt; are single bytes of a character that the tokeniser split apart.
      </p>
      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm">
        <label className="flex items-center gap-2">
          <span>Text</span>
          <select aria-label="Text" value={text} onChange={(e) => setText(e.currentTarget.value)} className="rounded border border-fd-border bg-fd-background px-2 py-1">
            {names.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="m-0 mt-2 whitespace-pre-wrap rounded bg-fd-background px-2 py-1 font-mono text-sm">{data.texts[text]}</p>
      <p className="m-0 mt-1 text-xs text-fd-muted-foreground">{chars} characters</p>

      <div className="mt-3 min-w-0 overflow-x-auto">
        <table className="w-full text-sm tabular-nums" data-testid="counts">
          <thead>
            <tr className="text-left text-xs text-fd-muted-foreground">
              <th className="pr-3 font-normal">Tokeniser (click to see its pieces)</th>
              <th className="pr-3 font-normal">Vocabulary</th>
              <th className="pr-3 font-normal">Tokens</th>
              <th className="font-normal">Characters per token</th>
            </tr>
          </thead>
          <tbody>
            {data.tokenizers.map((t) => {
              const n = t.tokens[text].length;
              return (
                <tr key={t.id} className={t.id === shown ? 'font-semibold' : ''}>
                  <td className="pr-3">
                    <button type="button" onClick={() => setShown(t.id)} className="text-left underline decoration-dotted underline-offset-2">
                      {t.label}
                    </button>
                  </td>
                  <td className="pr-3">{t.vocab.toLocaleString('en-US')}</td>
                  <td className="pr-3">
                    <span className="inline-block h-2 rounded-sm align-middle" style={{ width: Math.max(2, n * 1.4), background: n === fewest ? BLUE : VIOLET, opacity: 0.8 }} />{' '}
                    {n}
                  </td>
                  <td>{(chars / n).toFixed(1)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="m-0 mt-3 text-xs text-fd-muted-foreground">
        {tok.label}: {tok.tokens[text].length} tokens (␣ is a space, ↵ a new line; ## and ▁ are the WordPiece and SentencePiece word markers)
      </p>
      <p className="m-0 mt-1 flex flex-wrap gap-1" data-testid="pieces">
        {tok.tokens[text].map(([idn, p], i) => (
          <span key={i} title={`token id ${idn}`} className="inline-block rounded border border-fd-border px-1 font-mono text-xs" style={{ background: i % 2 ? 'color-mix(in srgb, #7c3aed 10%, transparent)' : 'color-mix(in srgb, #2563eb 10%, transparent)' }}>
            {visible(p)}
          </span>
        ))}
      </p>
    </figure>
  );
}
