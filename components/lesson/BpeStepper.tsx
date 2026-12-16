'use client';

import { useMemo, useState } from 'react';
import { SUFFIX, encode, trainBpe } from '@/lib/bpe';

const CORPORA: Record<string, { label: string; text: string }> = {
  classic: {
    label: 'Classic: low ×5, lower ×2, newest ×6, widest ×3',
    text: 'low '.repeat(5) + 'lower '.repeat(2) + 'newest '.repeat(6) + 'widest '.repeat(3),
  },
  paragraph: {
    label: 'A short paragraph about cats',
    text:
      'The cat sat on the mat. The cat saw the rat, and the rat ran. ' +
      'A fat cat and a thin cat sat together; then the cats ran after the rats.',
  },
};

const MAX_MERGES = 60;
const show = (t: string) => (t.endsWith(SUFFIX) ? t.slice(0, -SUFFIX.length) + '_' : t);
const BLUE = '#2563eb';
const VIOLET = '#7c3aed';

function Piece({ text, fresh }: { text: string; fresh?: boolean }) {
  const end = text.endsWith(SUFFIX);
  const body = end ? text.slice(0, -SUFFIX.length) : text;
  return (
    <span
      className="inline-block rounded border px-1 font-mono text-xs"
      style={{ borderColor: fresh ? BLUE : 'var(--color-fd-border)', background: fresh ? 'color-mix(in srgb, #2563eb 12%, transparent)' : undefined }}
    >
      {body}
      {end && <span className="text-fd-muted-foreground">_</span>}
    </span>
  );
}

export function BpeStepper() {
  const [corpus, setCorpus] = useState('classic');
  const [own, setOwn] = useState('the quick brown fox jumps over the lazy dog and the quick cat');
  const [steps, setSteps] = useState(0);
  const [word, setWord] = useState('lowest');

  const text = corpus === 'own' ? own : CORPORA[corpus].text;
  const full = useMemo(() => trainBpe(text, MAX_MERGES), [text]);
  const available = full.merges.length;
  const n = Math.min(steps, available);
  const state = useMemo(() => trainBpe(text, n), [text, n]);
  const merges = full.merges.slice(0, n).map((m) => m.pair);
  const last = n > 0 ? full.merges[n - 1] : null;
  const next = n < available ? full.merges[n] : null;
  const lastToken = last ? last.pair[0] + last.pair[1] : null;
  const totalTokens = state.words.reduce((a, w) => a + w.pieces.length * w.count, 0);
  const tried = encode(word, merges);

  const changeCorpus = (c: string) => {
    setCorpus(c);
    setSteps(0);
  };

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">
        Byte-pair encoding starts from single characters and repeatedly merges the most frequent adjacent pair into a new token. The
        underscore marks the end of a word (written &lt;/w&gt; in the notation of the original paper). The merges match the Hugging Face
        tokenizers library exactly.
      </p>
      <div className="mt-3 flex flex-wrap items-end gap-x-6 gap-y-2 text-sm">
        <label className="flex min-w-0 max-w-full items-center gap-2">
          <span className="shrink-0">Training text</span>
          <select aria-label="Training text" value={corpus} onChange={(e) => changeCorpus(e.currentTarget.value)} className="min-w-0 max-w-full rounded border border-fd-border bg-fd-background px-2 py-1">
            {Object.entries(CORPORA).map(([k, c]) => (
              <option key={k} value={k}>
                {c.label}
              </option>
            ))}
            <option value="own">Your own text</option>
          </select>
        </label>
      </div>
      {corpus === 'own' && (
        <label className="mt-2 block text-sm">
          <span className="text-xs text-fd-muted-foreground">Your text</span>
          <textarea
            aria-label="Your text"
            value={own}
            onChange={(e) => {
              setOwn(e.currentTarget.value.slice(0, 400));
              setSteps(0);
            }}
            rows={2}
            className="mt-1 w-full rounded border border-fd-border bg-fd-background px-2 py-1 font-mono text-xs"
          />
        </label>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
        <button type="button" onClick={() => setSteps(0)} className="rounded border border-fd-border px-2 py-1 hover:bg-fd-accent">
          Reset
        </button>
        <button type="button" onClick={() => setSteps(Math.max(0, n - 1))} disabled={n === 0} className="rounded border border-fd-border px-2 py-1 hover:bg-fd-accent disabled:opacity-40">
          Back
        </button>
        <button type="button" onClick={() => setSteps(n + 1)} disabled={!next} className="rounded border border-fd-border px-2 py-1 hover:bg-fd-accent disabled:opacity-40">
          Next merge
        </button>
        <label className="ml-2 flex items-center gap-2">
          <span>Merges learned</span>
          <input
            type="range"
            aria-label="Merges learned"
            min={0}
            max={available}
            value={n}
            onChange={(e) => setSteps(Number(e.currentTarget.value))}
            className="w-40 accent-fd-primary"
          />
          <span data-testid="merge-count" className="tabular-nums">
            {n}
          </span>
          <span className="text-fd-muted-foreground">of {available}</span>
        </label>
        <span className="text-xs text-fd-muted-foreground">
          {available === MAX_MERGES ? '(the first 60 shown). ' : ''}Vocabulary: {state.vocab.length} tokens. The training text is now {totalTokens} tokens long.
        </span>
      </div>

      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div className="min-w-0">
          <p className="m-0 mb-1 text-xs text-fd-muted-foreground">Words in the training text, split into current tokens</p>
          <ul className="m-0 max-h-56 list-none space-y-1 overflow-y-auto p-0 text-sm">
            {state.words.map((w) => (
              <li key={w.word} className="flex flex-wrap items-center gap-1">
                <span className="w-8 text-right text-xs tabular-nums text-fd-muted-foreground">×{w.count}</span>
                {w.pieces.map((p, i) => (
                  <Piece key={i} text={p} fresh={p === lastToken} />
                ))}
              </li>
            ))}
          </ul>
        </div>
        <div className="min-w-0 space-y-3">
          <div>
            <p className="m-0 mb-1 text-xs text-fd-muted-foreground">Most frequent pairs now (the next merge is the first one)</p>
            {next ? (
              <table className="text-sm tabular-nums" data-testid="candidates">
                <tbody>
                  {next.candidates.slice(0, 5).map((c, i) => (
                    <tr key={c.pair.join('|')} style={{ color: i === 0 ? VIOLET : undefined }} className={i === 0 ? 'font-semibold' : ''}>
                      <td className="pr-2">
                        <Piece text={c.pair[0]} /> + <Piece text={c.pair[1]} />
                      </td>
                      <td>{c.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="m-0 text-sm">No pairs left: every word is now a single token.</p>
            )}
            {next && next.candidates.length > 1 && next.candidates[1].count === next.candidates[0].count && (
              <p className="m-0 mt-1 text-xs text-fd-muted-foreground">A tie: the pair whose tokens entered the vocabulary first wins. (Hugging Face numbers word-final tokens in an order that changes between runs, so it can break such ties differently each time.)</p>
            )}
          </div>
          <div>
            <p className="m-0 mb-1 text-xs text-fd-muted-foreground">Merges learned, in order</p>
            <ol className="m-0 max-h-28 list-decimal overflow-y-auto pl-6 font-mono text-xs" data-testid="merges">
              {merges.map(([a, b], i) => (
                <li key={i}>
                  {show(a)} + {show(b)}
                </li>
              ))}
            </ol>
          </div>
          <div>
            <label className="flex items-center gap-2 text-sm">
              <span>Try a word</span>
              <input
                aria-label="Try a word"
                value={word}
                onChange={(e) => setWord(e.currentTarget.value.slice(0, 40))}
                className="w-40 rounded border border-fd-border bg-fd-background px-2 py-1 font-mono text-xs"
              />
            </label>
            <p className="m-0 mt-1 flex flex-wrap gap-1" aria-live="polite">
              {tried.map((p, i) => (
                <Piece key={i} text={p} />
              ))}
              <span className="sr-only" data-testid="try-tokens">
                {tried.join(' ')}
              </span>
            </p>
            <p className="m-0 mt-1 text-xs text-fd-muted-foreground">
              {tried.length} token{tried.length === 1 ? '' : 's'}. New text is split by replaying the merges in the order they were learned.
            </p>
          </div>
        </div>
      </div>
    </figure>
  );
}
