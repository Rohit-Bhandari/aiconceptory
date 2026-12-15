'use client';

import { useId, useState } from 'react';
import { BATCHES, FEATURES, NORMS, normalise, type NormKind } from '@/lib/norm-layers';

const f2 = (v: number) => (Math.abs(v) < 0.005 ? '0.00' : v.toFixed(2));
// blue for below the group's average, violet for above, stronger for larger values
const shade = (v: number) => {
  const a = Math.min(Math.abs(v) / 2.5, 1) * 0.55;
  return v >= 0 ? `rgba(124, 58, 237, ${a})` : `rgba(37, 99, 235, ${a})`;
};

export function NormAxes() {
  const id = useId();
  const [kind, setKind] = useState<NormKind>('batch');
  const [batch, setBatch] = useState<'A' | 'B'>('A');
  const X = BATCHES[batch];
  const out = normalise(X, kind);
  const other = normalise(BATCHES[batch === 'A' ? 'B' : 'A'], kind)[0];
  const changed = out[0].some((v, j) => Math.abs(v - other[j]) > 1e-9);
  const norm = NORMS.find((n) => n.id === kind)!;
  // cells in the same normalisation group share a border colour on the inside edges
  const cellBorder = (i: number, j: number) =>
    kind === 'batch'
      ? { borderLeft: j > 0 ? '2px solid var(--color-fd-muted-foreground)' : undefined }
      : { borderTop: i > 0 ? '2px solid var(--color-fd-muted-foreground)' : undefined };

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">
        A batch of four examples with six features on very different scales. Choose a normalisation and see which numbers it averages over. Example 1 is the same customer in both batches.
      </p>
      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm">
        <fieldset className="m-0 border-0 p-0">
          <legend className="text-xs text-fd-muted-foreground">Normalisation</legend>
          <div className="mt-1 flex flex-wrap gap-3">
            {NORMS.map((n) => (
              <label key={n.id} className="flex items-center gap-1">
                <input type="radio" name={`${id}-k`} checked={kind === n.id} onChange={() => setKind(n.id)} className="accent-fd-primary" />
                {n.label}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="m-0 border-0 p-0">
          <legend className="text-xs text-fd-muted-foreground">Other examples in the batch</legend>
          <div className="mt-1 flex flex-wrap gap-3">
            {(['A', 'B'] as const).map((b) => (
              <label key={b} className="flex items-center gap-1">
                <input type="radio" name={`${id}-b`} checked={batch === b} onChange={() => setBatch(b)} className="accent-fd-primary" />
                {b === 'A' ? 'Batch A (mixed)' : 'Batch B (big spenders)'}
              </label>
            ))}
          </div>
        </fieldset>
      </div>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">
        {norm.label} normalises {norm.over}.
      </p>

      <div className="mt-3 grid gap-4 lg:grid-cols-2">
        {[
          { title: 'Input', M: X, raw: true },
          { title: `After ${norm.label}`, M: out, raw: false },
        ].map(({ title, M, raw }) => (
          <div key={title} className="overflow-x-auto">
            <table className="w-full border-collapse font-mono text-xs tabular-nums" data-testid={raw ? 'input' : 'output'}>
              <caption className="pb-1 text-left font-sans text-xs text-fd-muted-foreground">{title}</caption>
              <thead>
                <tr>
                  <th className="px-1 py-0.5 text-left font-sans font-normal text-fd-muted-foreground" scope="col">
                    #
                  </th>
                  {FEATURES.map((f) => (
                    <th key={f} className="px-1 py-0.5 text-right font-sans font-normal text-fd-muted-foreground" scope="col">
                      {f}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {M.map((row, i) => (
                  <tr key={i} className={i === 0 ? 'font-semibold' : undefined}>
                    <th scope="row" className="px-1 py-0.5 text-left font-sans font-normal">
                      {i + 1}
                    </th>
                    {row.map((v, j) => (
                      <td key={j} className="px-1 py-0.5 text-right" style={raw ? undefined : { background: shade(v), ...cellBorder(i, j) }}>
                        {raw ? v : f2(v)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">
        Violet is above the group’s average, blue below; the thick lines separate the groups that are normalised together ({kind === 'batch' ? 'columns' : 'rows'}).
      </p>
      <figcaption role="status" aria-live="polite" className="mt-3 text-sm">
        {kind === 'batch'
          ? `Example 1 comes out as ${out[0].map(f2).join(', ')} in this batch${changed ? ` and ${other.map(f2).join(', ')} in the other one` : ''}: its normalised values depend on who else is in the batch. That is why BatchNorm needs a fixed running average at inference time, works badly with tiny batches, and acts as a mild regulariser during training.`
          : `Example 1 comes out as ${out[0].map(f2).join(', ')} whichever batch it is in: ${norm.label} only looks at the example's own features, so it behaves the same in training and inference and at any batch size. ${
              kind === 'rms' ? 'RMSNorm skips subtracting the mean, so the values are not centred; it is cheaper and is what most large language models use.' : 'Note that it mixes features measured in different units, which is why it suits embeddings better than raw columns like these.'
            }`}
      </figcaption>
    </figure>
  );
}
