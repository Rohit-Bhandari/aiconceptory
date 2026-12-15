'use client';

import { useEffect, useId, useState } from 'react';
import { ARCHS, DEPTHS, EVAL_EVERY, STEPS, startDeep, type Arch, type DeepResult } from '@/lib/deep-net';

const W = 320;
const H = 150;
const X0 = 34;
const sci = (v: number) => (!Number.isFinite(v) ? 'NaN' : v === 0 ? '0' : v >= 0.01 && v < 1000 ? v.toPrecision(3) : v.toExponential(1));
// gradient chart: log scale from 1e-6 to 1e14
const GLO = -6;
const GHI = 14;
const gy = (v: number) => {
  const e = Math.log10(Math.max(v, 1e-30));
  return 8 + ((GHI - Math.min(GHI, Math.max(GLO, e))) / (GHI - GLO)) * (H - 30);
};
const LMAX = 1.2;
const ly = (v: number) => 8 + (1 - Math.min(Math.max(v, 0), LMAX) / LMAX) * (H - 30);
const lx = (t: number) => X0 + (t / STEPS) * (W - X0 - 8);
// steps advanced per animation frame, so a 64-block run still draws smoothly
const CHUNK: Record<number, number> = { 4: 60, 16: 20, 32: 10, 64: 5 };

interface View {
  key: string;
  gradNorms: number[];
  initialLoss: number;
  losses: number[];
  step: number;
  result: DeepResult | null;
}

export function DepthExplorer() {
  const id = useId();
  const [depth, setDepth] = useState(64);
  const [arch, setArch] = useState<Arch>('plain');
  const [view, setView] = useState<View | null>(null);
  const key = `${depth}-${arch}`;

  useEffect(() => {
    const run = startDeep(depth, arch);
    let cancelled = false;
    let raf = 0;
    const show = () =>
      setView({ key, gradNorms: run.gradNorms, initialLoss: run.initialLoss, losses: run.losses, step: run.step, result: run.done ? run.result() : null });
    show();
    const tick = () => {
      if (cancelled) return;
      run.advance(CHUNK[depth] ?? 10);
      show();
      if (!run.done) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
    };
  }, [depth, arch, key]);

  const v = view && view.key === key ? view : null;
  const g = v?.gradNorms ?? [];
  const res = v?.result;
  const L = depth;
  const gx = (l: number) => X0 + (L === 1 ? 0 : (l / (L - 1)) * (W - X0 - 8));

  let verdict = 'Training…';
  if (res) {
    const g1 = res.gradNorms[0];
    const gL = res.gradNorms[L - 1];
    const acc = `${(res.accuracy * 100).toFixed(0)}% training accuracy`;
    if (res.diverged)
      verdict = `Exploded: the starting loss is already ${sci(res.initialLoss)}. Each residual block adds its output to the stream, and with nothing to rescale it the stream roughly doubles block after block. The first update is enormous and the loss becomes NaN. Residual connections need normalisation (or branches that start near zero).`;
    else if (res.finalLoss > 0.68 && arch === 'plain')
      verdict = `The signal dies out: He initialisation keeps the signal's size steady only on average, and with 16 units per block the random losses add up. By block ${L} the activations have nearly vanished and many units are off for every input, so the output is the same whatever the input. Every gradient is tiny (block 1: ${sci(g1)}, block ${L}: ${sci(gL)}) and the loss stays at guessing.`;
    else if (res.finalLoss > 0.68)
      verdict = `Unstable gradient: LayerNorm keeps each block's input in range going forward, but on the way back the gradient is multiplied by every block, and by block 1 it has grown to ${sci(g1)} (${sci(gL)} at block ${L}). The early weights get wild updates and the loss stays at ${sci(res.finalLoss)}.`;
    else if (res.finalLoss > 0.35)
      verdict = `Struggling: it learns something (loss ${sci(res.finalLoss)}, ${acc}), but much less than a shallower network. ${
        arch === 'plain' ? `The signal is already fading through the blocks (gradient at block 1: ${sci(g1)}).` : `The gradient at block 1 (${sci(g1)}) is far from the one at block ${L} (${sci(gL)}).`
      } Add more blocks and it stops learning.`;
    else
      verdict = `Trains: loss ${sci(res.finalLoss)} and ${(res.accuracy * 100).toFixed(0)}% training accuracy after ${STEPS} steps.${arch === 'resnorm' && L >= 32 ? ` The skip connections carry the gradient straight to block 1 (${sci(g1)}) and LayerNorm keeps every block's input in a sensible range.` : ''}`;
  }

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">
        A narrow network (16 units per block, ReLU, He initialisation) learns the two-moons data with SGD and momentum. Choose how many blocks to stack and whether they get residual connections, LayerNorm, or both (pre-norm: x + block(LayerNorm(x)), as in transformers).
      </p>
      <div className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
        <fieldset className="m-0 border-0 p-0">
          <legend className="text-xs text-fd-muted-foreground">Blocks</legend>
          <div className="mt-1 flex flex-wrap gap-3">
            {DEPTHS.map((d) => (
              <label key={d} className="flex items-center gap-1">
                <input type="radio" name={`${id}-d`} checked={depth === d} onChange={() => setDepth(d)} className="accent-fd-primary" />
                {d}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="m-0 border-0 p-0">
          <legend className="text-xs text-fd-muted-foreground">Architecture</legend>
          <div className="mt-1 flex flex-col gap-1">
            {ARCHS.map((a) => (
              <label key={a.id} className="flex items-center gap-2">
                <input type="radio" name={`${id}-a`} checked={arch === a.id} onChange={() => setArch(a.id)} className="accent-fd-primary" />
                {a.label}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        <div>
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Size of the gradient for each block's weights at the start, on a log scale" className="w-full rounded border border-fd-border bg-fd-background">
            {[-6, -2, 2, 6, 10, 14].map((e) => (
              <g key={e}>
                <line x1={X0} x2={W - 8} y1={gy(10 ** e)} y2={gy(10 ** e)} stroke="var(--color-fd-border)" />
                <text x={X0 - 4} y={gy(10 ** e) + 4} fontSize={10} textAnchor="end" fill="var(--color-fd-muted-foreground)">{`1e${e}`}</text>
              </g>
            ))}
            <line x1={X0} x2={W - 8} y1={gy(1)} y2={gy(1)} stroke="var(--color-fd-muted-foreground)" strokeDasharray="2 3" />
            {g.length > 0 && <polyline points={g.map((val, l) => `${gx(l)},${gy(val)}`).join(' ')} fill="none" stroke="var(--color-fd-primary)" strokeWidth={2} />}
            {g.length <= 16 && g.map((val, l) => <circle key={l} cx={gx(l)} cy={gy(val)} r={2.5} fill="var(--color-fd-primary)" />)}
            <text x={X0} y={H - 6} fontSize={10} fill="var(--color-fd-muted-foreground)">block 1</text>
            <text x={W - 8} y={H - 6} fontSize={10} textAnchor="end" fill="var(--color-fd-muted-foreground)">block {L}</text>
          </svg>
          <p className="m-0 mt-1 text-xs text-fd-muted-foreground">Size of the gradient of each block’s weights before training (log scale; dotted line at 1).</p>
        </div>
        <div>
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Training loss during training" className="w-full rounded border border-fd-border bg-fd-background">
            {[0, 0.4, 0.8, 1.2].map((val) => (
              <g key={val}>
                <line x1={X0} x2={W - 8} y1={ly(val)} y2={ly(val)} stroke="var(--color-fd-border)" />
                <text x={X0 - 4} y={ly(val) + 4} fontSize={10} textAnchor="end" fill="var(--color-fd-muted-foreground)">{val}</text>
              </g>
            ))}
            <line x1={X0} x2={W - 8} y1={ly(Math.LN2)} y2={ly(Math.LN2)} stroke="var(--color-fd-muted-foreground)" strokeDasharray="2 3" />
            <text x={W - 10} y={ly(Math.LN2) - 3} fontSize={10} textAnchor="end" fill="var(--color-fd-muted-foreground)">0.693 = guessing</text>
            {[0, 150, 300].map((t) => (
              <text key={t} x={lx(t)} y={H - 6} fontSize={10} textAnchor={t === 0 ? 'start' : t === 300 ? 'end' : 'middle'} fill="var(--color-fd-muted-foreground)">{t}</text>
            ))}
            {v && (
              <polyline
                points={v.losses
                  .map((val, i) => (Number.isFinite(val) ? `${lx(i * EVAL_EVERY)},${ly(val)}` : null))
                  .filter(Boolean)
                  .join(' ')}
                fill="none"
                stroke="var(--color-fd-primary)"
                strokeWidth={2}
              />
            )}
          </svg>
          <p className="m-0 mt-1 text-xs text-fd-muted-foreground">Training loss every {EVAL_EVERY} steps (values above 1.2 sit on the top edge).</p>
        </div>
      </div>

      <dl className="m-0 mt-3 grid grid-cols-2 gap-2 font-mono text-sm tabular-nums sm:grid-cols-4">
        <div>
          <dt className="font-sans text-xs text-fd-muted-foreground">Gradient at block 1</dt>
          <dd className="m-0" data-testid="grad-first">{v ? sci(g[0]) : '…'}</dd>
        </div>
        <div>
          <dt className="font-sans text-xs text-fd-muted-foreground">Starting loss</dt>
          <dd className="m-0" data-testid="start-loss">{v ? sci(v.initialLoss) : '…'}</dd>
        </div>
        <div>
          <dt className="font-sans text-xs text-fd-muted-foreground">Step</dt>
          <dd className="m-0" data-testid="step">{v ? v.step : 0}</dd>
        </div>
        <div>
          <dt className="font-sans text-xs text-fd-muted-foreground">Final loss</dt>
          <dd className="m-0" data-testid="final-loss">{res ? sci(res.finalLoss) : '…'}</dd>
        </div>
      </dl>
      <figcaption role="status" aria-live="polite" className="mt-3 text-sm">
        {verdict}
      </figcaption>
    </figure>
  );
}
