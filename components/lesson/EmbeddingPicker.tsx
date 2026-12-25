'use client';

import { useState } from 'react';
import models from '@/lib/data/embedding-models.json';
import { showBytes, vectorGigabytes } from '@/lib/vector-memory';

const CASES = ['English', 'German', 'Spanish', 'Hindi', 'Hindi question, English text', 'scientific papers'] as const;
const CUTS = [
  { name: 'all numbers', most: Infinity },
  { name: 'first 256', most: 256 },
  { name: 'first 128', most: 128 },
];

export function EmbeddingPicker() {
  const [which, setWhich] = useState(0);
  const [cut, setCut] = useState(0);
  const [power, setPower] = useState(7);
  const science = CASES[which] === 'scientific papers';
  const vectors = 10 ** power;
  const rows = models.map((m) => {
    const numbers = science ? Math.min(m.size, CUTS[cut].most) : m.size;
    const score = science ? (m.science as Record<string, number>)[String(numbers)] : (m.scores as Record<string, number>)[CASES[which]];
    return { ...m, numbers, score, memory: vectorGigabytes(vectors, numbers) };
  });
  const best = Math.max(...rows.map((r) => r.score));
  const button = 'rounded border border-fd-border px-2 py-0.5 hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0">What do you search?</p>
      <div className="mt-1 flex flex-wrap gap-1" role="group" aria-label="What do you search?">
        {CASES.map((c, i) => (
          <button key={c} type="button" aria-pressed={i === which} onClick={() => setWhich(i)} className={button}>
            {c}
          </button>
        ))}
      </div>
      {science && (
        <>
          <p className="m-0 mt-3">Keep of each vector</p>
          <div className="mt-1 flex flex-wrap gap-1" role="group" aria-label="Keep of each vector">
            {CUTS.map((c, i) => (
              <button key={c.name} type="button" aria-pressed={i === cut} onClick={() => setCut(i)} className={button}>
                {c.name}
              </button>
            ))}
          </div>
        </>
      )}
      <label className="mt-3 block tabular-nums">
        {vectors.toLocaleString('en-GB')} passages
        <input type="range" min={4} max={9} step={1} value={power} onChange={(e) => setPower(Number(e.target.value))} className="mt-1 block w-full" />
      </label>
      <ul data-testid="embedding-picker" role="status" className="m-0 mt-4 list-none space-y-3 p-0">
        {rows.map((r) => (
          <li key={r.name}>
            <div className="flex flex-wrap justify-between gap-x-3">
              <span className={r.score === best ? 'font-semibold' : ''}>{r.name}</span>
              <span className="tabular-nums">
                {r.score.toFixed(1)}
                {r.score === best ? ' (best)' : ''}
              </span>
            </div>
            <span className="mt-1 block h-3 overflow-hidden rounded bg-fd-muted">
              <span className="block h-full" style={{ width: `${r.score}%`, background: r.score === best ? '#15803d' : '#2563eb' }} />
            </span>
            <span className="block text-xs tabular-nums text-fd-muted-foreground">
              {showBytes(r.memory)} for the vectors ({r.numbers} numbers each), about {r.speed} texts per second, {r.params.toFixed(0)} million parameters, {r.licence}
            </span>
          </li>
        ))}
      </ul>
      <p className="m-0 mt-4 text-xs text-fd-muted-foreground">
        {science ? 'nDCG@10 for 300 claims and 2,000 papers (SciFact).' : 'Share of 1,190 questions with the right one of 240 paragraphs in first place (XQuAD).'} Measured in our notebook on a small laptop GPU, texts cut after 256 tokens. The memory is
        calculated: passages × numbers × 4 bytes.
      </p>
    </figure>
  );
}
