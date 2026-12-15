'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { fromBase64, meanPrecisionAtK, precisionAtK, shiftImage, toVectors, topK, type Vec } from '@/lib/embed-search';

export interface EmbedSearchData {
  classes: string[];
  labels: number[];
  dim: number;
  images: string;
  emb: { plain: string; aug: string; plainShifted: string; augShifted: string };
  map: { pixels: number[][]; plain: number[][]; aug: number[][] };
}

type Mode = 'pixels' | 'plain' | 'aug';

const MODES: { id: Mode; label: string }[] = [
  { id: 'pixels', label: 'Raw pixels (784 numbers)' },
  { id: 'plain', label: 'Embedding (32 numbers)' },
  { id: 'aug', label: 'Embedding trained with shifted images' },
];

const BLUE = '#2563eb';
const VIOLET = '#7c3aed';
const SHIFT = 3;
const K = 5;
const COLS = 12;

const INTRO =
  'Each of these 120 Fashion-MNIST test images (12 of each class) is a query. Pick one and the widget finds its 5 nearest neighbours by cosine similarity, either on the raw pixels or on the 32-number embedding that a small CNN learned while classifying clothes (the notebook trains it).';

function Thumb({ pixels, size = 56, label }: { pixels: Vec; size?: number; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas?.getContext('2d') ?? null;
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
  return <canvas ref={ref} width={28} height={28} role="img" aria-label={label} style={{ width: size, height: size, imageRendering: 'pixelated' }} className="rounded-sm" />;
}

export function EmbeddingSearch() {
  const [data, setData] = useState<EmbedSearchData | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    import('@/lib/data/embed-search.json')
      .then((m) => live && setData(m.default as EmbedSearchData))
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
        {failed ? 'The images could not be loaded. Reload the page to try again.' : 'Loading 120 images and their embeddings…'}
      </p>
    </figure>
  );
}

export function Explorer({ data }: { data: EmbedSearchData }) {
  const id = useId();
  const [mode, setMode] = useState<Mode>('plain');
  const [query, setQuery] = useState(0);
  const [shifted, setShifted] = useState(false);

  const { labels, classes } = data;
  const n = labels.length;
  const per = n / classes.length;
  const images = useMemo(() => toVectors(fromBase64(data.images), 784, false) as Uint8Array[], [data]);
  const feats = useMemo(() => {
    const e = (b64: string) => toVectors(fromBase64(b64), data.dim, true) as Int8Array[];
    const shiftedPixels = images.map((im) => shiftImage(im, SHIFT));
    return {
      pixels: { gallery: images as Vec[], shifted: shiftedPixels as Vec[] },
      plain: { gallery: e(data.emb.plain) as Vec[], shifted: e(data.emb.plainShifted) as Vec[] },
      aug: { gallery: e(data.emb.aug) as Vec[], shifted: e(data.emb.augShifted) as Vec[] },
    };
  }, [data, images]);

  const table = useMemo(() => {
    const out = {} as Record<Mode, { orig: number; shifted: number }>;
    for (const m of MODES) {
      const f = feats[m.id];
      out[m.id] = { orig: meanPrecisionAtK(f.gallery, f.gallery, labels, K), shifted: meanPrecisionAtK(f.shifted, f.gallery, labels, K) };
    }
    return out;
  }, [feats, labels]);

  const f = feats[mode];
  const q = shifted ? f.shifted[query] : f.gallery[query];
  const hits = topK(q, f.gallery, K, query);
  const p = precisionAtK(hits, labels, labels[query]);
  const queryPixels = shifted ? feats.pixels.shifted[query] : images[query];
  const points = data.map[mode];
  const cls = labels[query];

  const verdict =
    mode === 'pixels'
      ? shifted
        ? 'Pixel comparison breaks when the query moves: the neighbours are whatever images happen to have bright pixels in the same places.'
        : 'Raw pixels already find similar shapes, but they match brightness patterns, not meaning.'
      : mode === 'plain'
        ? shifted
          ? 'This embedding was trained only on centred images, so it never learned that a shifted shoe is still a shoe. Shifted queries fail almost as badly as with pixels.'
          : 'The embedding groups items by what the classifier needed to tell apart, so most neighbours share the query’s class.'
        : shifted
          ? 'Trained on images moved at random by up to 3 pixels, this embedding treats a shifted image as the same item: shifted queries still work.'
          : 'Training with random shifts made the embedding shift-tolerant at a small cost on centred queries.';

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">{INTRO}</p>
      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm">
        <fieldset className="m-0 border-0 p-0">
          <legend className="text-xs text-fd-muted-foreground">Compare images by</legend>
          <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
            {MODES.map((m) => (
              <label key={m.id} className="flex items-center gap-1">
                <input type="radio" name={`${id}-m`} checked={mode === m.id} onChange={() => setMode(m.id)} className="accent-fd-primary" />
                {m.label}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="flex items-center gap-2 self-end">
          <input type="checkbox" checked={shifted} onChange={(e) => setShifted(e.currentTarget.checked)} className="accent-fd-primary" />
          <span>Move the query {SHIFT} pixels right</span>
        </label>
      </div>

      <div className="mt-3 flex flex-wrap items-end gap-x-4 gap-y-2 text-sm">
        <label className="flex items-center gap-2">
          <span>Query class</span>
          <select
            value={cls}
            onChange={(e) => setQuery(Number(e.currentTarget.value) * per + (query % per))}
            className="rounded border border-fd-border bg-fd-background px-2 py-1"
          >
            {classes.map((c, i) => (
              <option key={c} value={i}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2">
          <span>Example</span>
          <select
            value={query % per}
            onChange={(e) => setQuery(cls * per + Number(e.currentTarget.value))}
            className="rounded border border-fd-border bg-fd-background px-2 py-1"
          >
            {Array.from({ length: per }, (_, i) => (
              <option key={i} value={i}>
                {i + 1}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-3 grid gap-4 sm:grid-cols-[auto_1fr]">
        <div>
          <p className="m-0 mb-1 text-xs text-fd-muted-foreground">Query</p>
          <div className="rounded border-2 p-0.5" style={{ borderColor: BLUE }}>
            <Thumb pixels={queryPixels} size={84} label={`Query: ${classes[cls]}${shifted ? `, moved ${SHIFT} pixels right` : ''}`} />
          </div>
          <p className="m-0 mt-1 text-xs">{classes[cls]}</p>
        </div>
        <div className="min-w-0">
          <p className="m-0 mb-1 text-xs text-fd-muted-foreground">5 nearest neighbours (cosine similarity)</p>
          <ol className="m-0 flex list-none flex-wrap gap-3 p-0" data-testid="hits">
            {hits.map((h) => {
              const same = labels[h.index] === cls;
              return (
                <li key={h.index} className="text-xs">
                  <div className="rounded border-2 p-0.5" style={{ borderColor: VIOLET }}>
                    <Thumb pixels={images[h.index]} label={classes[labels[h.index]]} />
                  </div>
                  <p className="m-0 mt-1 tabular-nums">{h.score.toFixed(3)}</p>
                  <p className={`m-0 ${same ? '' : 'text-fd-muted-foreground'}`}>
                    {same ? '✓' : '✗'} {classes[labels[h.index]]}
                  </p>
                </li>
              );
            })}
          </ol>
          <p className="m-0 mt-2 text-sm">
            Precision@5 for this query: <span data-testid="p-query" className="font-semibold tabular-nums">{Math.round(p * K)} of 5</span>
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="min-w-0">
          <p className="m-0 mb-1 text-xs text-fd-muted-foreground">Average precision@5 over all 120 queries</p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm tabular-nums" data-testid="p5-table">
              <thead>
                <tr className="text-left text-xs text-fd-muted-foreground">
                  <th className="pr-3 font-normal">Compared by</th>
                  <th className="pr-3 font-normal">Query as is</th>
                  <th className="font-normal">Moved {SHIFT} px</th>
                </tr>
              </thead>
              <tbody>
                {MODES.map((m) => (
                  <tr key={m.id} className={m.id === mode ? 'font-semibold' : ''}>
                    <td className="pr-3">{m.label}</td>
                    <td className="pr-3">{table[m.id].orig.toFixed(2)}</td>
                    <td>{table[m.id].shifted.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="min-w-0">
          <p className="m-0 mb-1 text-xs text-fd-muted-foreground">
            Map of all 120 items (first two principal components). Blue: the query’s class; violet rings: the neighbours.
          </p>
          <svg viewBox="-1.1 -1.1 2.2 2.2" className="h-auto w-full max-w-[260px] rounded border border-fd-border" role="img" aria-label="Two-dimensional map of the 120 items">
            {points.map(([x, y], i) => (
              <circle key={i} cx={x} cy={-y} r={labels[i] === cls ? 0.035 : 0.025} fill={labels[i] === cls ? BLUE : 'currentColor'} opacity={labels[i] === cls ? 0.9 : 0.25} />
            ))}
            {hits.map((h) => (
              <circle key={`h${h.index}`} cx={points[h.index][0]} cy={-points[h.index][1]} r={0.06} fill="none" stroke={VIOLET} strokeWidth={0.015} />
            ))}
            <circle cx={points[query][0]} cy={-points[query][1]} r={0.075} fill="none" stroke={BLUE} strokeWidth={0.02} />
          </svg>
        </div>
      </div>
      <p role="status" className="m-0 mt-3 text-sm">
        {verdict}
      </p>
    </figure>
  );
}
