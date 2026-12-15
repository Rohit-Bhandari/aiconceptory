'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { clipLoss, infoNCE, negativeKind, softmax, tripletLoss, unitDistance } from '@/lib/contrastive';
import { fromBase64, toVectors } from '@/lib/embed-search';

export interface ContrastiveData {
  classes: string[];
  labels: number[];
  anchors: string; // base64 uint8, 28 x 28 per image
  candidates: string;
  sims: number[][];
}

const BLUE = '#2563eb';
const VIOLET = '#7c3aed';
const TAUS = [0.02, 0.03, 0.05, 0.07, 0.1, 0.15, 0.2, 0.3, 0.5, 0.7, 1];
const MARGINS = [0.1, 0.2, 0.5];

const INTRO =
  'A real training batch from the notebook: 12 Fashion-MNIST test images, each augmented twice and embedded by the supervised-contrastive encoder. Row i (view 1) should match column i (view 2); every other column is a negative. The colour of each cell is the cosine similarity.';

function Thumb({ pixels, size, label }: { pixels: Uint8Array; size: number; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = ref.current?.getContext('2d') ?? null;
    } catch {
      ctx = null;
    }
    if (!ctx) return;
    const img = ctx.createImageData(28, 28);
    for (let i = 0; i < 784; i++) {
      img.data[4 * i] = img.data[4 * i + 1] = img.data[4 * i + 2] = pixels[i];
      img.data[4 * i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }, [pixels]);
  return <canvas ref={ref} width={28} height={28} role="img" aria-label={label} style={{ width: size, height: size, imageRendering: 'pixelated' }} className="block rounded-sm" />;
}

export function ContrastiveExplorer() {
  const [data, setData] = useState<ContrastiveData | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    import('@/lib/data/contrastive-batch.json')
      .then((m) => live && setData(m.default as ContrastiveData))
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
        {failed ? 'The batch could not be loaded. Reload the page to try again.' : 'Loading the batch…'}
      </p>
    </figure>
  );
}

export function Explorer({ data }: { data: ContrastiveData }) {
  const id = useId();
  const [anchor, setAnchor] = useState(0);
  const [tauIndex, setTauIndex] = useState(4);
  const [margin, setMargin] = useState(0.2);
  const tau = TAUS[tauIndex];

  const { labels, classes, sims } = data;
  const B = labels.length;
  const anchors = useMemo(() => toVectors(fromBase64(data.anchors), 784, false) as Uint8Array[], [data]);
  const candidates = useMemo(() => toVectors(fromBase64(data.candidates), 784, false) as Uint8Array[], [data]);

  const row = sims[anchor];
  const probs = softmax(row, tau);
  const top = Math.max(...probs);
  const loss = infoNCE(row, anchor, tau);
  const batchLoss = clipLoss(sims, tau);
  const negatives = row.map((_, j) => j).filter((j) => j !== anchor);
  const negTotal = negatives.reduce((a, j) => a + probs[j], 0);
  const hardest = negatives.reduce((best, j) => (row[j] > row[best] ? j : best), negatives[0]);
  const hardestShare = probs[hardest] / negTotal;
  const sameClass = negatives.filter((j) => labels[j] === labels[anchor]);
  const falseShare = sameClass.reduce((a, j) => a + probs[j], 0) / negTotal;

  const dAP = unitDistance(row[anchor]);
  const kinds = negatives.map((j) => negativeKind(dAP, unitDistance(row[j]), margin));
  const count = (k: string) => kinds.filter((x) => x === k).length;
  const meanTriplet = negatives.reduce((a, j) => a + tripletLoss(dAP, unitDistance(row[j]), margin), 0) / negatives.length;

  const cell = 22;
  const thumb = 22;
  const W = 320;
  const H = 120;
  const barW = W / B;

  const verdict =
    tau <= 0.05
      ? `At τ = ${tau} the softmax is sharp: the most similar negatives take most of the push${sameClass.length ? ', and here some of them are the same class as the anchor, false negatives the loss pushes away anyway' : ''}.`
      : tau >= 0.5
        ? `At τ = ${tau} the softmax is flat: every negative gets a similar push, easy ones included, and the positive barely stands out, so learning is slow and blunt.`
        : `At τ = ${tau}, between the extremes: hard negatives get more of the push than easy ones without taking all of it. Contrastive models typically use τ between about 0.05 and 0.2 (CLIP learns it, ending near 0.01).`;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">{INTRO}</p>

      <div className="mt-3 flex flex-wrap items-end gap-x-6 gap-y-2 text-sm">
        <label className="flex items-center gap-2">
          <span>Anchor</span>
          <select value={anchor} onChange={(e) => setAnchor(Number(e.currentTarget.value))} className="rounded border border-fd-border bg-fd-background px-2 py-1">
            {labels.map((l, i) => (
              <option key={i} value={i}>
                {i + 1}. {classes[l]}
              </option>
            ))}
          </select>
        </label>
        <label className="flex min-w-[220px] flex-1 items-center gap-2">
          <span className="whitespace-nowrap">Temperature τ</span>
          <input
            type="range"
            min={0}
            max={TAUS.length - 1}
            step={1}
            value={tauIndex}
            onChange={(e) => setTauIndex(Number(e.currentTarget.value))}
            aria-valuetext={String(tau)}
            className="w-full accent-fd-primary"
          />
          <span className="w-10 tabular-nums" data-testid="tau">
            {tau}
          </span>
        </label>
      </div>

      <div className="mt-3 grid gap-4 lg:grid-cols-[auto_1fr]">
        <div className="min-w-0 overflow-x-auto">
          <p className="m-0 mb-1 text-xs text-fd-muted-foreground">Similarity matrix (click a row to make it the anchor)</p>
          <div className="inline-grid" style={{ gridTemplateColumns: `${thumb + 4}px repeat(${B}, ${cell}px)` }}>
            <span />
            {candidates.map((c, j) => (
              <div key={j} className="pb-1">
                <Thumb pixels={c} size={thumb - 2} label={`View 2 of item ${j + 1}, ${classes[labels[j]]}`} />
              </div>
            ))}
            {sims.map((r, i) => (
              <div key={i} className="contents">
                <button type="button" onClick={() => setAnchor(i)} className="pr-1" aria-label={`Use item ${i + 1}, ${classes[labels[i]]}, as the anchor`}>
                  <Thumb pixels={anchors[i]} size={thumb - 2} label={`View 1 of item ${i + 1}, ${classes[labels[i]]}`} />
                </button>
                {r.map((s, j) => (
                  <button
                    type="button"
                    key={j}
                    tabIndex={-1}
                    onClick={() => setAnchor(i)}
                    title={`cosine ${s.toFixed(2)}`}
                    style={{
                      width: cell,
                      height: cell,
                      background: `color-mix(in srgb, ${BLUE} ${Math.round(Math.max(0, s) * 100)}%, transparent)`,
                      outline: i === anchor ? `2px solid ${i === j ? BLUE : VIOLET}` : i === j ? '1px solid currentColor' : undefined,
                      outlineOffset: -2,
                    }}
                    aria-hidden="true"
                  />
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="min-w-0">
          <p className="m-0 mb-1 text-xs text-fd-muted-foreground">
            Softmax of similarity ÷ τ for anchor {anchor + 1} ({classes[labels[anchor]]}), scaled to the tallest bar. Blue: its positive. Violet: negatives; dots mark negatives of the same class.
          </p>
          <svg viewBox={`0 0 ${W} ${H + 18}`} className="h-auto w-full max-w-[420px]" role="img" aria-label={`Softmax probabilities for anchor ${anchor + 1} at temperature ${tau}`}>
            <line x1={0} x2={W} y1={H} y2={H} stroke="currentColor" strokeOpacity={0.3} />
            <line x1={0} x2={W} y1={14} y2={14} stroke="currentColor" strokeOpacity={0.12} strokeDasharray="3 3" />
            <text x={2} y={10} fontSize={9} fill="currentColor" opacity={0.7}>
              {top.toFixed(2)}
            </text>
            {probs.map((p, j) => {
              const h = (p / top) * (H - 14);
              return (
                <g key={j}>
                  <rect x={j * barW + 2} y={H - h} width={barW - 4} height={h} fill={j === anchor ? BLUE : VIOLET} opacity={j === anchor ? 0.95 : 0.75} />
                  <text x={j * barW + barW / 2} y={H + 12} textAnchor="middle" fontSize={9} fill="currentColor" opacity={0.7}>
                    {j + 1}
                  </text>
                  {j !== anchor && labels[j] === labels[anchor] && <circle cx={j * barW + barW / 2} cy={H - h - 6} r={2.5} fill={VIOLET} />}
                </g>
              );
            })}
          </svg>
          <dl className="m-0 mt-2 grid grid-cols-[auto_auto] gap-x-4 gap-y-1 text-sm tabular-nums sm:grid-cols-[auto_auto_auto_auto]">
            <dt className="text-fd-muted-foreground">Probability of the positive</dt>
            <dd className="m-0" data-testid="p-pos">
              {probs[anchor].toFixed(3)}
            </dd>
            <dt className="text-fd-muted-foreground">InfoNCE loss, this row</dt>
            <dd className="m-0" data-testid="row-loss">
              {loss.toFixed(3)}
            </dd>
            <dt className="text-fd-muted-foreground">Push on the hardest negative</dt>
            <dd className="m-0" data-testid="hardest-share">
              {(100 * hardestShare).toFixed(0)}%
            </dd>
            <dt className="text-fd-muted-foreground">Push on same-class negatives</dt>
            <dd className="m-0" data-testid="false-share">
              {sameClass.length ? `${(100 * falseShare).toFixed(0)}%` : 'none in batch'}
            </dd>
            <dt className="text-fd-muted-foreground">CLIP-style loss, whole batch</dt>
            <dd className="m-0" data-testid="clip-loss">
              {batchLoss.toFixed(3)}
            </dd>
          </dl>
        </div>
      </div>

      <div className="mt-4 text-sm">
        <fieldset className="m-0 border-0 p-0">
          <legend className="text-xs text-fd-muted-foreground">The same anchor with a triplet loss: margin</legend>
          <div className="mt-1 flex gap-4">
            {MARGINS.map((m) => (
              <label key={m} className="flex items-center gap-1">
                <input type="radio" name={`${id}-m`} checked={margin === m} onChange={() => setMargin(m)} className="accent-fd-primary" />
                {m}
              </label>
            ))}
          </div>
        </fieldset>
        <p className="m-0 mt-1" data-testid="triplet">
          Distance to the positive {dAP.toFixed(2)}. Of the {negatives.length} negatives, {count('hard')} hard (closer than the positive), {count('semi-hard')} semi-hard (inside the margin) and {count('easy')} easy (no loss). Mean triplet loss {meanTriplet.toFixed(3)}.
        </p>
      </div>

      <p role="status" className="m-0 mt-3 text-sm">
        {verdict}
      </p>
    </figure>
  );
}
