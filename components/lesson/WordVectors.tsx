'use client';

import { useEffect, useId, useMemo, useState } from 'react';
import { WordSpace, senseGap, type WordVectorData } from '@/lib/word-vectors';

const BLUE = '#2563eb';
const VIOLET = '#7c3aed';

const PRESETS: { a: string; b: string; c: string; note: string }[] = [
  { a: 'man', b: 'king', c: 'woman', note: 'The famous one works: the man-to-woman direction carries king close to queen.' },
  { a: 'france', b: 'paris', c: 'germany', note: 'Country to capital is one of the most reliable directions.' },
  { a: 'india', b: 'delhi', c: 'japan', note: 'Country to capital again.' },
  { a: 'big', b: 'bigger', c: 'small', note: 'Close but not exact: larger comes first, smaller second.' },
  { a: 'walking', b: 'walked', c: 'swimming', note: 'This one fails: swimming sits near sports words, so the sum lands on olympic, not swam.' },
  { a: 'man', b: 'doctor', c: 'woman', note: 'Bias learned from the text: the answer is nurse. Embeddings absorb the associations in their training data.' },
];

const INTRO =
  'Left: static word vectors from GloVe, one vector per word whatever the sentence. Right: the vector BERT gives the same word in six different sentences, layer by layer.';

export function WordVectors() {
  const [data, setData] = useState<WordVectorData | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    import('@/lib/data/word-vectors.json')
      .then((m) => live && setData(m.default as WordVectorData))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, []);
  if (data) return <Explorer data={data} />;
  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">{INTRO}</p>
      <p role="status" className="m-0 mt-3 text-sm text-fd-muted-foreground">
        {failed ? 'The word vectors could not be loaded. Reload the page to try again.' : 'Loading 2,500 word vectors…'}
      </p>
    </figure>
  );
}

function Scores({ items, testId }: { items: { word: string; score: number }[]; testId: string }) {
  return (
    <ol className="m-0 list-none space-y-0.5 p-0 text-sm tabular-nums" data-testid={testId}>
      {items.map((s) => (
        <li key={s.word} className="flex items-center gap-2">
          <span className="w-24 truncate">{s.word}</span>
          <span className="inline-block h-2 rounded-sm" style={{ width: Math.max(2, s.score * 90), background: BLUE, opacity: 0.75 }} />
          <span className="text-xs text-fd-muted-foreground">{s.score.toFixed(3)}</span>
        </li>
      ))}
    </ol>
  );
}

export function Explorer({ data }: { data: WordVectorData }) {
  const id = useId();
  const space = useMemo(() => new WordSpace(data), [data]);
  const [word, setWord] = useState('king');
  const [preset, setPreset] = useState(0);
  const [a, setA] = useState(PRESETS[0].a);
  const [b, setB] = useState(PRESETS[0].b);
  const [c, setC] = useState(PRESETS[0].c);
  const ctxWords = Object.keys(data.contexts);
  const [ctx, setCtx] = useState(ctxWords[0]);
  const [layer, setLayer] = useState(8);

  const clean = (s: string) => s.trim().toLowerCase();
  const nn = space.neighbours(clean(word));
  const missing = [a, b, c].map(clean).filter((w) => !space.has(w));
  const result = space.analogy(clean(a), clean(b), clean(c));
  const p = PRESETS[preset];
  const matchesPreset = clean(a) === p.a && clean(b) === p.b && clean(c) === p.c;
  const cw = data.contexts[ctx];
  const gap = senseGap(cw, layer);
  const m = cw.sims[layer];

  const choose = (i: number) => {
    setPreset(i);
    setA(PRESETS[i].a);
    setB(PRESETS[i].b);
    setC(PRESETS[i].c);
  };

  const input = 'w-24 rounded border border-fd-border bg-fd-background px-2 py-1 font-mono text-xs';

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">{INTRO}</p>
      <datalist id={`${id}-words`}>
        {data.words.slice(0, 2500).map((w) => (
          <option key={w} value={w} />
        ))}
      </datalist>
      <div className="mt-3 grid gap-5 lg:grid-cols-2">
        <div className="min-w-0">
          <p className="m-0 text-sm font-semibold">Static vectors (GloVe, 50 numbers per word)</p>
          <label className="mt-2 flex items-center gap-2 text-sm">
            <span>Nearest words to</span>
            <input aria-label="Nearest words to" list={`${id}-words`} value={word} onChange={(e) => setWord(e.currentTarget.value)} className={input} />
          </label>
          <div className="mt-2">{nn.length ? <Scores items={nn} testId="neighbours" /> : <p className="m-0 text-sm text-fd-muted-foreground">Not among the 2,500 words. Try another.</p>}</div>

          <p className="m-0 mt-4 text-sm">Analogy: a is to b as c is to ?</p>
          <div className="mt-1 flex flex-wrap gap-1">
            {PRESETS.map((q, i) => (
              <button
                type="button"
                key={i}
                onClick={() => choose(i)}
                aria-pressed={matchesPreset && preset === i}
                className="rounded border border-fd-border px-2 py-0.5 text-xs hover:bg-fd-accent aria-pressed:font-semibold"
              >
                {q.a} : {q.b} :: {q.c}
              </button>
            ))}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-1 text-sm">
            <input aria-label="Analogy word a" list={`${id}-words`} value={a} onChange={(e) => setA(e.currentTarget.value)} className={input} />
            <span>is to</span>
            <input aria-label="Analogy word b" list={`${id}-words`} value={b} onChange={(e) => setB(e.currentTarget.value)} className={input} />
            <span>as</span>
            <input aria-label="Analogy word c" list={`${id}-words`} value={c} onChange={(e) => setC(e.currentTarget.value)} className={input} />
            <span>is to ?</span>
          </div>
          <div className="mt-2">
            {missing.length ? (
              <p className="m-0 text-sm text-fd-muted-foreground">Not among the 2,500 words: {missing.join(', ')}.</p>
            ) : (
              <Scores items={result} testId="analogy" />
            )}
          </div>
          <p className="m-0 mt-2 text-xs text-fd-muted-foreground">
            Computed as the words nearest to b − a + c, leaving out a, b and c. {matchesPreset ? p.note : ''}
          </p>
        </div>

        <div className="min-w-0">
          <p className="m-0 text-sm font-semibold">Contextual vectors ({data.contextModel})</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
            <label className="flex items-center gap-2">
              <span>Word</span>
              <select aria-label="Word" value={ctx} onChange={(e) => setCtx(e.currentTarget.value)} className="rounded border border-fd-border bg-fd-background px-2 py-1">
                {ctxWords.map((w) => (
                  <option key={w}>{w}</option>
                ))}
              </select>
            </label>
            <label className="flex items-center gap-2">
              <span>Layer</span>
              <input type="range" aria-label="Layer" min={0} max={cw.sims.length - 1} value={layer} onChange={(e) => setLayer(Number(e.currentTarget.value))} className="w-32 accent-fd-primary" />
              <span className="w-12 tabular-nums" data-testid="layer">
                {layer === 0 ? '0 (input)' : layer}
              </span>
            </label>
          </div>
          <div className="mt-2 flex gap-3">
            <svg viewBox="0 0 132 132" className="h-auto w-32 shrink-0" role="img" aria-label={`Cosine similarity between the six uses of ${ctx} at layer ${layer}`}>
              {m.map((row, i) =>
                row.map((s, j) => (
                  <rect key={`${i}-${j}`} x={6 + j * 20} y={6 + i * 20} width={19} height={19} fill={cw.senses[i] === cw.senses[j] ? BLUE : VIOLET} opacity={Math.max(0.05, (s - 0.2) / 0.8)}>
                    <title>{`sentences ${i + 1} and ${j + 1}: ${s.toFixed(2)}`}</title>
                  </rect>
                )),
              )}
            </svg>
            <ol className="m-0 list-decimal space-y-0.5 pl-5 text-xs">
              {cw.sentences.map((s, i) => (
                <li key={i}>
                  <span className="text-fd-muted-foreground">({cw.senses[i]})</span> {s}
                </li>
              ))}
            </ol>
          </div>
          <p className="m-0 mt-2 text-sm tabular-nums" data-testid="gap">
            Same sense: {gap.same.toFixed(2)}. Different sense: {gap.different.toFixed(2)}.
          </p>
          <p className="m-0 mt-1 text-xs text-fd-muted-foreground">
            Stronger colour means more similar; blue pairs share a meaning, violet pairs do not. A static vector would give 1.00 for every pair.
          </p>
          <p role="status" className="m-0 mt-2 text-sm">
            {layer === 0
              ? 'At layer 0 BERT has only looked up the word and its position, so all six uses look alike, whatever they mean.'
              : gap.same - gap.different > 0.15
                ? `After ${layer} layers of attention, each use has absorbed its sentence: uses with the same meaning are clearly closer than uses with different meanings.`
                : 'Context is starting to separate the meanings.'}
          </p>
        </div>
      </div>
    </figure>
  );
}
