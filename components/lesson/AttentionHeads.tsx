'use client';

import { useEffect, useState } from 'react';

const BLUE = '#2563eb';

interface Row {
  tokens: string[];
  heads: Record<string, number[][]>;
}
export interface HeadsData {
  sentences: string[];
  bert: Row[];
  gpt2: Row[];
}

export const HEADS: { model: 'bert' | 'gpt2'; head: string; name: string; note: string; start: string }[] = [
  { model: 'bert', head: '8.10', name: 'BERT 8.10: pronouns to names', start: 'it she', note: 'Looks from a pronoun to the noun it stands for. Compare "tired" and "wide": only the last word changes, and the weight on "street" goes from 0 to 0.33.' },
  { model: 'bert', head: '6.10', name: 'BERT 6.10: another pronoun head', start: 'it she', note: 'Switches from "animal" to "street" when the last word changes from "tired" to "wide".' },
  { model: 'bert', head: '7.10', name: 'BERT 7.10: "the" to its noun', start: 'the', note: 'Each "the" looks at the noun it belongs to, even past the adjectives in "the old wooden cabinet".' },
  { model: 'bert', head: '2.9', name: 'BERT 2.9: next token', start: 'cross told keys', note: 'Looks one token to the right. BERT has no causal mask, so it may.' },
  { model: 'bert', head: '5.1', name: 'BERT 5.1: parks on [SEP]', start: 'cross told keys', note: 'Most weight goes to the [SEP] marker, whatever the sentence. Heads often do this when they have nothing to add.' },
  { model: 'gpt2', head: '4.11', name: 'GPT-2 4.11: previous token', start: 'cross told to', note: 'Looks one token to the left. GPT-2 is causal, so nobody can look right.' },
  { model: 'gpt2', head: '5.1', name: 'GPT-2 5.1: parks on the first token', start: 'cross told to', note: 'Nearly all weight goes to the first token, GPT-2\'s version of parking.' },
];

export function AttentionHeads() {
  const [data, setData] = useState<HeadsData | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    import('@/lib/data/attention-heads.json')
      .then((m) => live && setData(m.default as unknown as HeadsData))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, []);
  if (data) return <Explorer data={data} />;
  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p role="status" className="m-0 text-sm text-fd-muted-foreground">
        {failed ? 'The attention weights could not be loaded. Reload the page to try again.' : 'Loading real attention weights…'}
      </p>
    </figure>
  );
}

const startToken = (tokens: string[], start: string) =>
  start.split(' ').map((s) => tokens.findIndex((t) => t.toLowerCase() === s)).find((i) => i >= 0) ?? 1;

export function Explorer({ data }: { data: HeadsData }) {
  const [h, setH] = useState(0);
  const [s, setS] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const head = HEADS[h];
  const { tokens, heads } = data[head.model][s];
  const row = picked ?? startToken(tokens, head.start);
  const w = heads[head.head][row];
  const top = w.map((x, j) => ({ x, j })).sort((a, b) => b.x - a.x).slice(0, 3).filter((t) => t.x > 0);

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">Real attention weights from two trained models. Pick a head and a sentence, then click a word to see where it looks.</p>
      <div className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
        <label className="flex min-w-0 flex-col gap-1">
          <span>Head (layer.head, counting from 0)</span>
          <select
            value={h}
            onChange={(e) => {
              setH(Number(e.currentTarget.value));
              setPicked(null);
            }}
            className="min-w-0 max-w-full rounded border border-fd-border bg-fd-background px-2 py-1"
          >
            {HEADS.map((x, i) => (
              <option key={x.name} value={i}>
                {x.name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex min-w-0 flex-col gap-1">
          <span>Sentence</span>
          <select
            value={s}
            onChange={(e) => {
              setS(Number(e.currentTarget.value));
              setPicked(null);
            }}
            className="min-w-0 max-w-full rounded border border-fd-border bg-fd-background px-2 py-1"
          >
            {data.sentences.map((x, i) => (
              <option key={x} value={i}>
                {x}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="mt-4 flex flex-wrap gap-1" role="group" aria-label="Words of the sentence">
        {tokens.map((t, j) => (
          <button
            key={j}
            type="button"
            aria-pressed={j === row}
            onClick={() => setPicked(j)}
            className="rounded border border-fd-border px-1.5 py-1 text-center text-sm aria-pressed:border-2 aria-pressed:border-fd-foreground aria-pressed:font-semibold"
            style={{ backgroundColor: `color-mix(in srgb, ${BLUE} ${Math.round(w[j] * 0.6)}%, transparent)` }}
          >
            {t}
            <span className="block text-xs tabular-nums" data-testid={`w-${j}`}>
              {(w[j] / 100).toFixed(2)}
            </span>
          </button>
        ))}
      </div>
      <p role="status" className="m-0 mt-3 text-sm">
        <strong>{tokens[row]}</strong> looks at {top.map((t) => `${tokens[t.j]} (${(t.x / 100).toFixed(2)})`).join(', ')}.
      </p>
      <p className="m-0 mt-1 text-xs text-fd-muted-foreground">
        {head.note} The label describes what the head does on these sentences; heads rarely do one job cleanly.
      </p>
    </figure>
  );
}
