'use client';

import { useId, useMemo, useState, type KeyboardEvent } from 'react';
import { conv2d, maxPool2, outputSize, receptiveField, relu, RF_PRESETS, patchWindow, toUnit, type Grid } from '@/lib/conv';
import { IMAGES, KERNELS } from '@/lib/conv-data';

const KERNEL_LABELS: Record<string, string> = {
  identity: 'Identity',
  blur: 'Blur (box)',
  sharpen: 'Sharpen',
  vertical: 'Vertical edges (Sobel)',
  horizontal: 'Horizontal edges (Sobel)',
  learnedA: 'Learned filter A (5 × 5)',
  learnedB: 'Learned filter B (5 × 5)',
};

const BLUE = '#2563eb';
const fmt = (v: number) => (Math.abs(v) < 0.005 ? '0' : v.toFixed(2));

/** Grey level for a value: symmetric around mid-grey when the map has negative values. */
function shade(v: number, lo: number, hi: number): string {
  let t: number;
  if (lo < 0) {
    const m = Math.max(Math.abs(lo), Math.abs(hi)) || 1;
    t = 0.5 + v / (2 * m);
  } else {
    t = hi > 0 ? v / hi : 0;
  }
  const g = Math.round(255 * Math.min(1, Math.max(0, t)));
  return `rgb(${g},${g},${g})`;
}

function GridSvg({
  grid, label, highlight, onPick, size = 196,
}: {
  grid: Grid; label: string; highlight?: { r0: number; c0: number; r1: number; c1: number }; onPick?: (i: number, j: number) => void; size?: number;
}) {
  const n = grid.length;
  const cell = size / n;
  const flat = grid.flat();
  const lo = Math.min(...flat);
  const hi = Math.max(...flat);
  return (
    <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label} className="w-full max-w-[220px] rounded border border-fd-border" style={{ imageRendering: 'pixelated' }}>
      {grid.map((row, i) =>
        row.map((v, j) => (
          <rect
            key={`${i}-${j}`}
            x={j * cell}
            y={i * cell}
            width={cell + 0.3}
            height={cell + 0.3}
            fill={shade(v, lo, hi)}
            onClick={onPick ? () => onPick(i, j) : undefined}
            style={onPick ? { cursor: 'pointer' } : undefined}
          />
        )),
      )}
      {highlight && (
        <rect
          x={highlight.c0 * cell}
          y={highlight.r0 * cell}
          width={(highlight.c1 - highlight.c0 + 1) * cell}
          height={(highlight.r1 - highlight.r0 + 1) * cell}
          fill="none"
          stroke={BLUE}
          strokeWidth={2}
        />
      )}
    </svg>
  );
}

export function ConvExplorer() {
  const id = useId();
  const [image, setImage] = useState('Ankle boot');
  const [kernelName, setKernelName] = useState('vertical');
  const [stride, setStride] = useState(1);
  const [same, setSame] = useState(true);
  const [pool, setPool] = useState(false);
  // The selected position is kept in input pixels, so it stays on the same part of the image when the stride changes.
  const [sel, setSel] = useState<[number, number]>([14, 8]);
  const [preset, setPreset] = useState('three3');

  const kernel = KERNELS[kernelName];
  const k = kernel.length;
  const pad = same ? Math.floor(k / 2) : 0;
  const img = useMemo(() => toUnit(IMAGES[image]), [image]);
  const out = useMemo(() => conv2d(img, kernel, stride, pad), [img, kernel, stride, pad]);
  const pooled = useMemo(() => (pool ? maxPool2(relu(out)) : null), [pool, out]);
  const size = out.length;
  const [si, sj] = [Math.min(Math.floor(sel[0] / stride), size - 1), Math.min(Math.floor(sel[1] / stride), size - 1)];
  const win = patchWindow(si, sj, 28, k, stride, pad);

  const patch: number[][] = kernel.map((row, a) =>
    row.map((_, b) => {
      const r = si * stride - pad + a;
      const c = sj * stride - pad + b;
      return r < 0 || r >= 28 || c < 0 || c >= 28 ? 0 : img[r][c];
    }),
  );

  const move = (e: KeyboardEvent) => {
    const d: Record<string, [number, number]> = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
    const step = d[e.key];
    if (!step) return;
    e.preventDefault();
    setSel([Math.max(0, Math.min(size - 1, si + step[0])) * stride, Math.max(0, Math.min(size - 1, sj + step[1])) * stride]);
  };

  const rf = receptiveField(RF_PRESETS.find((p) => p.id === preset)!.layers);

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">
        Slide a small grid of weights (a kernel) over a 28 × 28 Fashion-MNIST image. Each output value is the sum of the kernel times the pixels under it. Click a cell of the output, or focus it and use the arrow keys, to see which pixels it comes from.
      </p>
      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm">
        <label className="flex items-center gap-2">
          <span>Image</span>
          <select value={image} onChange={(e) => setImage(e.currentTarget.value)} className="rounded border border-fd-border bg-fd-background px-2 py-1">
            {Object.keys(IMAGES).map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2">
          <span>Kernel</span>
          <select value={kernelName} onChange={(e) => setKernelName(e.currentTarget.value)} className="rounded border border-fd-border bg-fd-background px-2 py-1">
            {Object.keys(KERNELS).map((n) => (
              <option key={n} value={n}>
                {KERNEL_LABELS[n]}
              </option>
            ))}
          </select>
        </label>
        <fieldset className="m-0 border-0 p-0">
          <legend className="text-xs text-fd-muted-foreground">Stride</legend>
          <div className="mt-1 flex gap-3">
            {[1, 2].map((s) => (
              <label key={s} className="flex items-center gap-1">
                <input type="radio" name={`${id}-s`} checked={stride === s} onChange={() => setStride(s)} className="accent-fd-primary" />
                {s}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="m-0 border-0 p-0">
          <legend className="text-xs text-fd-muted-foreground">Padding</legend>
          <div className="mt-1 flex gap-3">
            <label className="flex items-center gap-1">
              <input type="radio" name={`${id}-p`} checked={!same} onChange={() => setSame(false)} className="accent-fd-primary" />
              none
            </label>
            <label className="flex items-center gap-1">
              <input type="radio" name={`${id}-p`} checked={same} onChange={() => setSame(true)} className="accent-fd-primary" />
              {Math.floor(k / 2)} (same size)
            </label>
          </div>
        </fieldset>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={pool} onChange={(e) => setPool(e.currentTarget.checked)} className="accent-fd-primary" />
          <span>Then ReLU and 2 × 2 max pooling</span>
        </label>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div>
          <p className="m-0 mb-1 text-xs text-fd-muted-foreground">Input, 28 × 28 (blue box: the pixels under the kernel)</p>
          <GridSvg grid={img} label={`${image}, 28 by 28 pixels`} highlight={win} />
        </div>
        <div tabIndex={0} onKeyDown={move} className="rounded outline-offset-2 focus-visible:outline focus-visible:outline-2" aria-label="Output feature map; use the arrow keys to move the selected cell">
          <p className="m-0 mb-1 text-xs text-fd-muted-foreground">
            Feature map, {size} × {size}
          </p>
          <GridSvg grid={out} label={`Feature map, ${size} by ${size}`} highlight={{ r0: si, c0: sj, r1: si, c1: sj }} onPick={(i, j) => setSel([i * stride, j * stride])} />
        </div>
        {pooled && (
          <div>
            <p className="m-0 mb-1 text-xs text-fd-muted-foreground">
              After ReLU and pooling, {pooled.length} × {pooled.length}
            </p>
            <GridSvg grid={pooled} label={`Pooled map, ${pooled.length} by ${pooled.length}`} />
          </div>
        )}
      </div>
      <p className="m-0 mt-1 text-xs text-fd-muted-foreground">Grey levels: in the feature map, mid-grey is 0, lighter is positive and darker is negative.</p>

      <div className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
        <div className="min-w-0">
          <p className="m-0 text-xs text-fd-muted-foreground">
            Output cell ({si}, {sj}) = sum of kernel × pixels
          </p>
          <div className="mt-1 overflow-x-auto">
          <table className="font-mono text-xs tabular-nums" data-testid="calc">
            <tbody>
              {kernel.map((row, a) => (
                <tr key={a}>
                  {row.map((w, b) => (
                    <td key={b} className="pr-2">
                      {fmt(w)}×{fmt(patch[a][b])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          </div>
          <p className="m-0 mt-1 font-mono text-sm tabular-nums" data-testid="cell-value">
            = {out[si][sj].toFixed(3)}
          </p>
        </div>
        <dl className="m-0 grid grid-cols-1 gap-1">
          <div>
            <dt className="text-xs text-fd-muted-foreground">Output size</dt>
            <dd className="m-0 font-mono tabular-nums" data-testid="out-size">
              ⌊(28 + 2×{pad} − {k}) / {stride}⌋ + 1 = {outputSize(28, k, stride, pad)}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-fd-muted-foreground">Parameters of this filter</dt>
            <dd className="m-0 font-mono tabular-nums">
              {k}×{k} weights + 1 bias = {k * k + 1}, shared by all {size * size} positions
            </dd>
          </div>
        </dl>
      </div>

      <div className="mt-4 border-t border-fd-border pt-3 text-sm">
        <label className="flex flex-wrap items-center gap-2">
          <span>Receptive field of</span>
          <select value={preset} onChange={(e) => setPreset(e.currentTarget.value)} className="rounded border border-fd-border bg-fd-background px-2 py-1">
            {RF_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </label>
        <div className="mt-2 overflow-x-auto">
          <table className="font-mono text-xs tabular-nums" data-testid="rf-table">
            <thead>
              <tr className="text-left font-sans text-fd-muted-foreground">
                <th className="pr-4 font-normal">Layer</th>
                <th className="pr-4 font-normal">Sees (pixels)</th>
                <th className="font-normal">Step between outputs</th>
              </tr>
            </thead>
            <tbody>
              {rf.map((s, i) => (
                <tr key={i}>
                  <td className="pr-4">
                    {i + 1}. {s.layer.kind === 'conv' ? 'conv' : 'pool'} {s.layer.k}×{s.layer.k}
                    {s.layer.s > 1 ? `, stride ${s.layer.s}` : ''}
                  </td>
                  <td className="pr-4">
                    {s.rf} × {s.rf}
                  </td>
                  <td>{s.jump}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p role="status" aria-live="polite" className="m-0 mt-2 text-sm">
          One output of the last layer depends on a {rf[rf.length - 1].rf} × {rf[rf.length - 1].rf} patch of the input. Each layer adds (kernel − 1) × the step so far, so strides and pooling make the receptive field grow much faster.
        </p>
      </div>
    </figure>
  );
}
