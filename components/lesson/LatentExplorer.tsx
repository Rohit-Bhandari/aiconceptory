'use client';

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { decode, loadLayer, normalSamples, toBytes, type Layer, type StoredLayer } from '@/lib/latent-decoder';

interface StoredModel {
  layers: [StoredLayer, StoredLayer];
  points: number[][]; // latent codes (or VAE means) of test images
  range: number; // half-width of the map
}

export interface LatentData {
  classes: string[];
  labels: number[];
  models: { ae: StoredModel; vae: StoredModel };
}

type ModelId = 'ae' | 'vae';

const BLUE = '#2563eb';
const VIOLET = '#7c3aed';
const SIZE = 300;

const INTRO =
  'Both models squeeze a Fashion-MNIST image into 2 numbers and rebuild it from them. The map shows the 2 numbers of 600 test images. Click or drag anywhere on the map (or focus it and use the arrow keys) to decode that point, and draw random points from a standard normal distribution to see what each model generates.';

function Picture({ pixels, size, label }: { pixels: Uint8Array; size: number; label: string }) {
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
  return <canvas ref={ref} width={28} height={28} role="img" aria-label={label} style={{ width: size, height: size, imageRendering: 'pixelated' }} className="rounded-sm" />;
}

export function LatentExplorer() {
  const [data, setData] = useState<LatentData | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    import('@/lib/data/latent-explorer.json')
      .then((m) => live && setData(m.default as LatentData))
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
        {failed ? 'The models could not be loaded. Reload the page to try again.' : 'Loading the two decoders…'}
      </p>
    </figure>
  );
}

export function Explorer({ data }: { data: LatentData }) {
  const id = useId();
  const [model, setModel] = useState<ModelId>('vae');
  const [z, setZ] = useState<[number, number]>([0, 0]);
  const [highlight, setHighlight] = useState(7);
  const [draw, setDraw] = useState(0);
  const dragging = useRef(false);

  const decoders = useMemo(() => {
    const load = (m: StoredModel) => [loadLayer(m.layers[0]), loadLayer(m.layers[1])] as [Layer, Layer];
    return { ae: load(data.models.ae), vae: load(data.models.vae) };
  }, [data]);

  const m = data.models[model];
  const R = m.range;
  const toPx = (v: number) => ((v + R) / (2 * R)) * SIZE;
  const toPy = (v: number) => ((R - v) / (2 * R)) * SIZE;
  const decoded = useMemo(() => toBytes(decode(decoders[model], z)), [decoders, model, z]);
  const samples = useMemo(() => (draw > 0 ? normalSamples(8, draw) : []), [draw]);
  const sampleImages = useMemo(() => samples.map((s) => toBytes(decode(decoders[model], s))), [samples, decoders, model]);

  const pick = (e: PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * 2 * R - R;
    const y = R - ((e.clientY - box.top) / box.height) * 2 * R;
    setZ([Math.max(-R, Math.min(R, x)), Math.max(-R, Math.min(R, y))]);
  };
  const keys = (e: KeyboardEvent) => {
    const step = R / 20;
    const d: Record<string, [number, number]> = { ArrowUp: [0, step], ArrowDown: [0, -step], ArrowLeft: [-step, 0], ArrowRight: [step, 0] };
    const s = d[e.key];
    if (!s) return;
    e.preventDefault();
    setZ(([x, y]) => [Math.max(-R, Math.min(R, x + s[0])), Math.max(-R, Math.min(R, y + s[1]))]);
  };
  const switchModel = (next: ModelId) => {
    setModel(next);
    setZ([0, 0]);
  };

  const ticks = [-1, -0.5, 0, 0.5, 1].map((f) => f * R);
  const fmt = (v: number) => (Math.abs(v) >= 10 ? v.toFixed(0) : v.toFixed(1));

  const verdict =
    model === 'ae'
      ? 'The autoencoder put its codes wherever reconstruction liked: spread over tens of units, mostly to the right of 0. Random points from N(0, I) all fall inside the small dashed circles at one edge of that cloud, so the generated images are a narrow mix of items, and points between clusters decode to blends.'
      : 'The KL term pulled the VAE codes into a compact cloud around 0 that the dashed circles (radius 1 and 2) mostly cover. Random points from N(0, I) land among real codes, so the samples look like clothes from many classes, though blurry.';

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">{INTRO}</p>
      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm">
        <fieldset className="m-0 border-0 p-0">
          <legend className="text-xs text-fd-muted-foreground">Model</legend>
          <div className="mt-1 flex gap-4">
            <label className="flex items-center gap-1">
              <input type="radio" name={`${id}-m`} checked={model === 'ae'} onChange={() => switchModel('ae')} className="accent-fd-primary" />
              Autoencoder
            </label>
            <label className="flex items-center gap-1">
              <input type="radio" name={`${id}-m`} checked={model === 'vae'} onChange={() => switchModel('vae')} className="accent-fd-primary" />
              Variational autoencoder (VAE)
            </label>
          </div>
        </fieldset>
        <label className="flex items-center gap-2 self-end">
          <span>Highlight</span>
          <select value={highlight} onChange={(e) => setHighlight(Number(e.currentTarget.value))} className="rounded border border-fd-border bg-fd-background px-2 py-1">
            {data.classes.map((c, i) => (
              <option key={c} value={i}>
                {c}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-3 grid gap-4 sm:grid-cols-[minmax(0,320px)_1fr]">
        <div className="min-w-0">
          <svg
            viewBox={`-28 -4 ${SIZE + 44} ${SIZE + 24}`}
            className="h-auto w-full touch-none rounded border border-fd-border outline-offset-2 focus-visible:outline focus-visible:outline-2"
            role="img"
            aria-label={`Latent map of the ${model === 'ae' ? 'autoencoder' : 'VAE'}; use the arrow keys to move the decoded point`}
            tabIndex={0}
            onKeyDown={keys}
          >
            <svg
              x={0}
              y={0}
              width={SIZE}
              height={SIZE}
              onPointerDown={(e) => {
                dragging.current = true;
                pick(e);
              }}
              onPointerMove={(e) => dragging.current && pick(e)}
              onPointerUp={() => (dragging.current = false)}
              onPointerLeave={() => (dragging.current = false)}
              style={{ cursor: 'crosshair' }}
            >
              <rect x={0} y={0} width={SIZE} height={SIZE} fill="transparent" />
              {ticks.map((t) => (
                <g key={t} stroke="currentColor" strokeOpacity={0.12}>
                  <line x1={toPx(t)} x2={toPx(t)} y1={0} y2={SIZE} />
                  <line y1={toPy(t)} y2={toPy(t)} x1={0} x2={SIZE} />
                </g>
              ))}
              {m.points.map(([x, y], i) => (
                <circle
                  key={i}
                  cx={toPx(x)}
                  cy={toPy(y)}
                  r={data.labels[i] === highlight ? 2.6 : 1.8}
                  fill={data.labels[i] === highlight ? BLUE : 'currentColor'}
                  opacity={data.labels[i] === highlight ? 0.9 : 0.22}
                />
              ))}
              {[1, 2].map((r) => (
                <circle key={r} cx={toPx(0)} cy={toPy(0)} r={(r / (2 * R)) * SIZE} fill="none" stroke={VIOLET} strokeDasharray="4 3" strokeWidth={1.2} />
              ))}
              {samples.map(([x, y], i) => (
                <text key={i} x={toPx(x)} y={toPy(y)} textAnchor="middle" dominantBaseline="central" fontSize={11} fill={VIOLET}>
                  ×
                </text>
              ))}
              <circle cx={toPx(z[0])} cy={toPy(z[1])} r={6} fill="none" stroke={BLUE} strokeWidth={2} />
            </svg>
            {ticks.map((t) => (
              <g key={`l${t}`} fontSize={9} fill="currentColor" opacity={0.6}>
                <text x={toPx(t)} y={SIZE + 12} textAnchor="middle">
                  {fmt(t)}
                </text>
                <text x={-4} y={toPy(t)} textAnchor="end" dominantBaseline="central">
                  {fmt(t)}
                </text>
              </g>
            ))}
          </svg>
          <p className="m-0 mt-1 text-xs text-fd-muted-foreground">
            Grey dots: test images ({data.classes[highlight]} in blue). Dashed violet circles: radius 1 and 2 around 0, where most N(0, I) samples fall.
          </p>
        </div>
        <div className="min-w-0">
          <p className="m-0 mb-1 text-xs text-fd-muted-foreground">Decoded point</p>
          <Picture pixels={decoded} size={112} label={`Image decoded from z = (${z[0].toFixed(2)}, ${z[1].toFixed(2)})`} />
          <p className="m-0 mt-1 text-sm tabular-nums" data-testid="z">
            z = ({z[0].toFixed(2)}, {z[1].toFixed(2)})
          </p>
          <button
            type="button"
            onClick={() => setDraw((d) => d + 1)}
            className="mt-3 rounded border border-fd-border bg-fd-background px-3 py-1.5 text-sm hover:bg-fd-accent"
          >
            Draw 8 random points from N(0, I)
          </button>
          {sampleImages.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5" data-testid="samples">
              {sampleImages.map((p, i) => (
                <Picture key={i} pixels={p} size={48} label={`Sample ${i + 1}`} />
              ))}
            </div>
          )}
        </div>
      </div>
      <p role="status" className="m-0 mt-3 text-sm">
        {verdict}
      </p>
    </figure>
  );
}
