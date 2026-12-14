'use client';

import { useEffect, useId, useRef, useState } from 'react';
import data from '@/lib/data/svd-image.json';
import { numericalRank, reconstruct, relativeError, storedNumbers, type SvdImage } from '@/lib/lowrank';

const img = data as SvdImage;
const N = img.size;
const RANK = numericalRank(img.s);
const FULL = N * N;

function draw(canvas: HTMLCanvasElement | null, values: ArrayLike<number>) {
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) return; // no canvas support (for example in tests)
  const image = ctx.createImageData(N, N);
  for (let i = 0; i < FULL; i++) {
    const g = Math.max(0, Math.min(255, Math.round(values[i])));
    image.data.set([g, g, g, 255], i * 4);
  }
  ctx.putImageData(image, 0, 0);
}

function Picture({ label, values }: { label: string; values: ArrayLike<number> }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => draw(ref.current, values), [values]);
  return (
    <div className="min-w-0">
      <canvas
        ref={ref}
        width={N}
        height={N}
        role="img"
        aria-label={label}
        className="aspect-square w-full rounded-md border border-fd-border [image-rendering:pixelated]"
      />
      <p className="m-0 mt-1 text-center text-xs text-fd-muted-foreground">{label}</p>
    </div>
  );
}

export function LowRankExplorer() {
  const id = useId();
  const [k, setK] = useState(5);
  const approx = reconstruct(img, k);
  const err = relativeError(img.s, k);
  const stored = storedNumbers(k, N, N);

  // Singular values on a log scale, so the small ones are still visible.
  const logs = img.s.map((s) => Math.log10(Math.max(s, 1e-2)));
  const top = Math.max(...logs);
  const bottom = -2;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">
        A 64 × 64 grey picture is a matrix of 4,096 numbers. Keep only the first k pieces of its SVD and rebuild it.
      </p>

      <div className="mt-3 grid grid-cols-2 gap-3 sm:max-w-md">
        <Picture label="Original" values={img.pixels} />
        <Picture label={`Rank ${k}`} values={approx} />
      </div>

      <label htmlFor={`${id}-k`} className="mt-4 block text-sm font-medium">
        Pieces kept, k = <span className="font-mono tabular-nums">{k}</span>
      </label>
      <input
        id={`${id}-k`}
        type="range"
        min={1}
        max={img.k_max}
        step={1}
        value={k}
        onChange={(e) => setK(Number(e.currentTarget.value))}
        className="mt-1 w-full accent-fd-primary sm:max-w-md"
      />

      <dl className="m-0 mt-3 grid gap-2 font-mono text-sm tabular-nums sm:grid-cols-2">
        <div>
          <dt className="font-sans text-xs text-fd-muted-foreground">Numbers stored: k × (64 + 64 + 1)</dt>
          <dd className="m-0">
            <span data-testid="stored">{stored.toLocaleString('en-US')}</span> of 4,096 (
            <span data-testid="stored-pct">{Math.round((stored / FULL) * 100)}%</span>)
          </dd>
        </div>
        <div>
          <dt className="font-sans text-xs text-fd-muted-foreground">Error left: ‖A − Aₖ‖ ÷ ‖A‖</dt>
          <dd className="m-0" data-testid="error">
            {(err * 100).toFixed(1)}%
          </dd>
        </div>
      </dl>

      <svg viewBox="0 0 640 120" className="mt-4 w-full" role="img" aria-label="Singular values on a log scale, largest first">
        {logs.map((l, i) => {
          const h = ((l - bottom) / (top - bottom)) * 100;
          return (
            <rect
              key={i}
              x={i * 10 + 1}
              y={105 - h}
              width={8}
              height={Math.max(h, 0.5)}
              fill={i < k ? 'var(--color-fd-primary)' : 'var(--color-fd-muted-foreground)'}
              fillOpacity={i < k ? 0.9 : 0.35}
            />
          );
        })}
        <text x={0} y={118} fontSize={11} fill="var(--color-fd-muted-foreground)">
          σ₁
        </text>
        <text x={640} y={118} fontSize={11} textAnchor="end" fill="var(--color-fd-muted-foreground)">
          σ₆₄ (log scale)
        </text>
      </svg>

      <figcaption role="status" aria-live="polite" className="mt-2 text-sm">
        {k >= RANK
          ? `Exact. This picture has rank ${RANK}: every singular value after the ${RANK}th is 0, so ${RANK} pieces rebuild it perfectly.`
          : `Each extra piece adds the next most important pattern. The bars show why: the first few singular values are far larger than the rest.`}
      </figcaption>
    </figure>
  );
}
