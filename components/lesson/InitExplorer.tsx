'use client';

import { useId, useMemo, useState } from 'react';
import { ACTIVATIONS, LAYERS, SCHEMES, layerStats, type Activation, type Scheme } from '@/lib/init-stats';

const W = 320;
const H = 170;
const LO = -12;
const HI = 10;
const lx = (l: number) => 34 + (l / (LAYERS - 1)) * (W - 46);
const ly = (v: number) => {
  const e = Math.log10(Math.max(v, 1e-30));
  return 8 + ((HI - Math.min(HI, Math.max(LO, e))) / (HI - LO)) * (H - 28);
};
const sci = (v: number) => (v === 0 ? '0' : v >= 0.01 && v < 1000 ? v.toPrecision(3) : v.toExponential(1));
const ACT_LABEL: Record<Activation, string> = { tanh: 'tanh', relu: 'ReLU', sigmoid: 'sigmoid', linear: 'none (linear)' };

export function InitExplorer() {
  const id = useId();
  const [scheme, setScheme] = useState<Scheme>('one');
  const [act, setAct] = useState<Activation>('tanh');
  const [layer, setLayer] = useState(LAYERS);
  const s = useMemo(() => layerStats(scheme, act), [scheme, act]);
  const last = LAYERS - 1;
  const hist = s.hist[layer - 1];
  const hmax = Math.max(...hist);

  const ratio = s.actStd[last] / s.actStd[0];
  let verdict: string;
  if (s.actStd[last] < 1e-3) verdict = `Vanishing: the signal shrinks layer by layer to ${sci(s.actStd[last])} at layer 10, and the gradient reaching layer 1 is ${sci(s.gradStd[0])}. The early layers would barely learn.`;
  else if (s.actStd[last] > 1e3) verdict = `Exploding: values grow to ${sci(s.actStd[last])} by layer 10 and gradients to ${sci(s.gradStd[0])}. Training would diverge.`;
  else if ((act === 'tanh' || act === 'sigmoid') && s.saturated[last] > 0.5) verdict = `Saturated: ${(s.saturated[last] * 100).toFixed(0)}% of layer-10 outputs are pinned near ±1, where tanh is flat. The weights are so large that the gradient reaching layer 1 is ${sci(s.gradStd[0])}: erratic and huge.`;
  else if (s.gradStd[0] > 1e3) verdict = `The forward signal stays bounded, but the gradient explodes to ${sci(s.gradStd[0])} by layer 1. Training would be unstable.`;
  else if (s.gradStd[0] < 1e-3) verdict = `The forward signal survives (layer 10 std ${sci(s.actStd[last])}), but the gradient fades to ${sci(s.gradStd[0])} by layer 1. ${act === 'sigmoid' ? 'Sigmoid’s slope is at most 0.25 and its outputs are all positive, so every layer shrinks the gradient.' : ''}`;
  else if (ratio < 0.1) verdict = `Shrinking: the spread falls from ${sci(s.actStd[0])} at layer 1 to ${sci(s.actStd[last])} at layer 10. In a deeper network it would vanish.${act === 'relu' ? ' ReLU zeroes half its inputs, so it needs twice the weight variance: He initialisation.' : ''}`;
  else if (ratio > 10) verdict = `Growing: the spread rises from ${sci(s.actStd[0])} at layer 1 to ${sci(s.actStd[last])} at layer 10. In a deeper network it would explode.${act === 'linear' ? ' He’s extra factor of 2 is meant to make up for ReLU discarding half the signal; without ReLU it overshoots.' : ''}`;
  else verdict = `Healthy: activations keep a steady spread (layer 10 std ${sci(s.actStd[last])}) and the gradient reaching layer 1 is ${sci(s.gradStd[0])}, neither vanishing nor exploding.${act === 'relu' ? ` About ${(s.zero[last] * 100).toFixed(0)}% of ReLU outputs are zero, which is normal.` : ''}`;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">
        200 random inputs pass through 10 layers of 100 units each. Choose how the weights start and which activation follows each layer, then watch the spread of the signal going forward and of the gradient coming back.
      </p>
      <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
        <fieldset className="m-0 border-0 p-0">
          <legend className="text-xs text-fd-muted-foreground">Initial weights</legend>
          <div className="mt-1 flex flex-col gap-1">
            {SCHEMES.map((x) => (
              <label key={x.id} className="flex items-center gap-2">
                <input type="radio" name={`${id}-s`} checked={scheme === x.id} onChange={() => setScheme(x.id)} className="accent-fd-primary" />
                {x.label} <span className="text-xs text-fd-muted-foreground">{x.formula}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="m-0 border-0 p-0">
          <legend className="text-xs text-fd-muted-foreground">Activation</legend>
          <div className="mt-1 flex flex-col gap-1">
            {ACTIVATIONS.map((a) => (
              <label key={a} className="flex items-center gap-2">
                <input type="radio" name={`${id}-a`} checked={act === a} onChange={() => setAct(a)} className="accent-fd-primary" />
                {ACT_LABEL[a]}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        <div>
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Standard deviation of activations and gradients by layer, on a log scale" className="w-full rounded border border-fd-border bg-fd-background">
            {[-12, -8, -4, 0, 4, 8].map((e) => (
              <g key={e}>
                <line x1={30} x2={W - 6} y1={ly(10 ** e)} y2={ly(10 ** e)} stroke="var(--color-fd-border)" />
                <text x={2} y={ly(10 ** e) + 4} fontSize={9} fill="var(--color-fd-muted-foreground)">{e === 0 ? '1' : `1e${e}`}</text>
              </g>
            ))}
            <polyline points={s.actStd.map((v, l) => `${lx(l)},${ly(v)}`).join(' ')} fill="none" stroke="var(--color-fd-primary)" strokeWidth={2} />
            <polyline points={s.gradStd.map((v, l) => `${lx(l)},${ly(v)}`).join(' ')} fill="none" stroke="var(--color-fd-foreground)" strokeWidth={1.6} strokeDasharray="5 3" />
            {s.actStd.map((v, l) => <circle key={l} cx={lx(l)} cy={ly(v)} r={2.5} fill="var(--color-fd-primary)" />)}
            {Array.from({ length: LAYERS }, (_, l) => (
              <text key={l} x={lx(l)} y={H - 6} fontSize={9} textAnchor="middle" fill="var(--color-fd-muted-foreground)">{l + 1}</text>
            ))}
          </svg>
          <p className="m-0 mt-1 text-xs text-fd-muted-foreground">
            Solid: spread (std) of each layer’s outputs. Dashed: spread of the gradient flowing into each layer. Log scale; layer number along the bottom.
          </p>
        </div>
        <div>
          <label htmlFor={`${id}-l`} className="flex items-center gap-2 text-sm">
            <span>Layer</span>
            <input id={`${id}-l`} type="range" min={1} max={LAYERS} value={layer} onChange={(e) => setLayer(Number(e.currentTarget.value))} className="min-w-0 flex-1 accent-fd-primary" />
            <span className="w-6 font-mono tabular-nums">{layer}</span>
          </label>
          <svg viewBox="0 0 220 90" role="img" aria-label={`Histogram of layer ${layer} outputs`} className="mt-1 w-full max-w-xs">
            {hist.map((v, i) => (
              <rect key={i} x={10 + i * 10} y={78 - (hmax ? (v / hmax) * 70 : 0)} width={9} height={hmax ? (v / hmax) * 70 : 0} fill="var(--color-fd-primary)" fillOpacity={0.8} />
            ))}
            <line x1={10} x2={210} y1={78} y2={78} stroke="var(--color-fd-border)" />
            <text x={10} y={88} fontSize={8} fill="var(--color-fd-muted-foreground)">{s.histRange[0]}</text>
            <text x={210} y={88} fontSize={8} textAnchor="end" fill="var(--color-fd-muted-foreground)">{s.histRange[1]}{act === 'relu' ? '+' : ''}</text>
          </svg>
          <dl className="m-0 mt-2 grid grid-cols-2 gap-2 font-mono text-sm tabular-nums">
            <div>
              <dt className="font-sans text-xs text-fd-muted-foreground">Layer {layer} output std</dt>
              <dd className="m-0" data-testid="act-std">{sci(s.actStd[layer - 1])}</dd>
            </div>
            <div>
              <dt className="font-sans text-xs text-fd-muted-foreground">Gradient std at layer 1</dt>
              <dd className="m-0" data-testid="grad-std">{sci(s.gradStd[0])}</dd>
            </div>
            <div>
              <dt className="font-sans text-xs text-fd-muted-foreground">Saturated (|h| &gt; 0.99)</dt>
              <dd className="m-0">{(s.saturated[layer - 1] * 100).toFixed(0)}%</dd>
            </div>
            <div>
              <dt className="font-sans text-xs text-fd-muted-foreground">Exactly zero</dt>
              <dd className="m-0">{(s.zero[layer - 1] * 100).toFixed(0)}%</dd>
            </div>
          </dl>
        </div>
      </div>
      <figcaption role="status" aria-live="polite" className="mt-3 text-sm">
        {verdict}
      </figcaption>
    </figure>
  );
}
