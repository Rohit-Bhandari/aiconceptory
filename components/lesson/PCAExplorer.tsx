'use client';

import { useId, useMemo, useState } from 'react';
import { PCA_CLOUD } from '@/lib/unsupervised-data';
import { covariance, pca, project, varianceAlong } from '@/lib/pca2d';

const SIZE = 300;
const PAD = 8;
const px = (x: number) => PAD + (x / 10) * (SIZE - 2 * PAD);
const py = (y: number) => PAD + ((10 - y) / 10) * (SIZE - 2 * PAD);
const DEG = Math.PI / 180;

export function PCAExplorer() {
  const id = useId();
  const [deg, setDeg] = useState(0);
  const p = useMemo(() => pca(PCA_CLOUD), []);
  const [sxx, , syy] = useMemo(() => covariance(PCA_CLOUD), []);
  const total = sxx + syy;
  const angle = deg * DEG;
  const kept = varianceAlong(PCA_CLOUD, angle);
  const proj = project(PCA_CLOUD, angle);
  const [mx, my] = p.mean;
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const pc1Deg = Math.round(((p.angle / DEG) % 180 + 180) % 180);
  const atPC1 = deg === pc1Deg;

  const note = atPC1
    ? `This is the first principal component, at ${pc1Deg}°. No other direction keeps more of the spread: ${(p.ratio[0] * 100).toFixed(1)}% of the total variance. The leftover ${(p.ratio[1] * 100).toFixed(1)}% lies along PC2 (dashed), at right angles. Keeping only PC1 turns two numbers per point into one while losing very little.`
    : `Each point is replaced by its shadow on the line. Along this direction the shadows keep ${((kept / total) * 100).toFixed(1)}% of the total variance; the rest is lost as the grey residual segments. Turn the line to keep as much as possible, or jump to PC1.`;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">
        Sixty points with two correlated features. Choose a direction to squeeze them onto: PCA picks the direction that
        keeps the most variance.
      </p>
      <div className="mt-3 grid gap-4 sm:grid-cols-[minmax(0,20rem)_1fr]">
        <div>
          <svg viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={`Points projected onto a line at ${deg} degrees`} className="w-full rounded border border-fd-border bg-fd-background">
            {PCA_CLOUD.map(([x, y], i) => (
              <line key={`r${i}`} x1={px(x)} y1={py(y)} x2={px(proj[i].recon[0])} y2={py(proj[i].recon[1])} stroke="var(--color-fd-muted-foreground)" strokeOpacity={0.6} />
            ))}
            <line x1={px(mx - 12 * c)} y1={py(my - 12 * s)} x2={px(mx + 12 * c)} y2={py(my + 12 * s)} stroke="var(--color-fd-primary)" strokeWidth={2} />
            {atPC1 && (
              <line x1={px(mx - 12 * p.pc2[0])} y1={py(my - 12 * p.pc2[1])} x2={px(mx + 12 * p.pc2[0])} y2={py(my + 12 * p.pc2[1])} stroke="var(--color-fd-foreground)" strokeDasharray="5 4" strokeWidth={1.4} />
            )}
            {PCA_CLOUD.map(([x, y], i) => (
              <circle key={i} cx={px(x)} cy={py(y)} r={3} fill="var(--color-fd-foreground)" fillOpacity={0.75} />
            ))}
            {proj.map((q, i) => (
              <circle key={`p${i}`} cx={px(q.recon[0])} cy={py(q.recon[1])} r={2.2} fill="var(--color-fd-primary)" />
            ))}
          </svg>
          <label htmlFor={`${id}-a`} className="mt-3 flex items-center gap-2 text-sm">
            <span className="w-24">Direction</span>
            <input id={`${id}-a`} type="range" min={0} max={179} value={deg} onChange={(e) => setDeg(Number(e.currentTarget.value))} className="min-w-0 flex-1 accent-fd-primary" />
            <span className="w-10 text-right font-mono tabular-nums" data-testid="deg">{deg}°</span>
          </label>
          <button type="button" onClick={() => setDeg(pc1Deg)} className="mt-2 rounded border border-fd-border px-3 py-1 text-sm hover:bg-fd-accent">
            Jump to PC1
          </button>
        </div>
        <div className="min-w-0">
          <dl className="m-0 grid grid-cols-2 gap-3 font-mono text-sm tabular-nums">
            <div>
              <dt className="font-sans text-xs text-fd-muted-foreground">Variance kept on the line</dt>
              <dd className="m-0 text-base" data-testid="kept">{((kept / total) * 100).toFixed(1)}%</dd>
            </div>
            <div>
              <dt className="font-sans text-xs text-fd-muted-foreground">Variance lost (residuals)</dt>
              <dd className="m-0 text-base" data-testid="lost">{(((total - kept) / total) * 100).toFixed(1)}%</dd>
            </div>
          </dl>
          <svg viewBox="0 0 240 70" role="img" aria-label="Share of variance kept at each direction" className="mt-3 w-full max-w-xs">
            <polyline
              points={Array.from({ length: 180 }, (_, d) => `${(d / 179) * 236 + 2},${66 - (varianceAlong(PCA_CLOUD, d * DEG) / total) * 62}`).join(' ')}
              fill="none"
              stroke="var(--color-fd-foreground)"
              strokeWidth={1.4}
            />
            <line x1={(deg / 179) * 236 + 2} x2={(deg / 179) * 236 + 2} y1={2} y2={68} stroke="var(--color-fd-primary)" strokeWidth={1.4} />
          </svg>
          <p className="m-0 mt-1 text-xs text-fd-muted-foreground">
            Variance kept (0 to 100%) for every direction from 0° to 179°. The peak is PC1; the lowest point, 90° away, is PC2.
          </p>
          <p className="m-0 mt-3 text-xs">
            Covariance matrix: <span className="font-mono">[[{sxx.toFixed(2)}, {covariance(PCA_CLOUD)[1].toFixed(2)}], [{covariance(PCA_CLOUD)[1].toFixed(2)}, {syy.toFixed(2)}]]</span>. Its eigenvalues,{' '}
            <span className="font-mono">{p.values[0].toFixed(2)}</span> and <span className="font-mono">{p.values[1].toFixed(2)}</span>, are the variances along PC1 and PC2.
          </p>
        </div>
      </div>
      <figcaption role="status" aria-live="polite" className="mt-3 text-sm">
        {note}
      </figcaption>
    </figure>
  );
}
