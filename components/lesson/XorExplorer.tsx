'use client';

import { useId, useMemo, useState } from 'react';
import {
  XOR_X,
  XOR_Y,
  forward,
  initNet,
  lossAcc,
  newPerceptron,
  perceptronAccuracy,
  perceptronEpoch,
  step,
  type Act,
  type Net,
  type Perceptron,
} from '@/lib/mlp';

type Mode = 'perceptron' | 'network';
const SIZE = 280;
const LIM = 2;
const px = (v: number) => ((v + LIM) / (2 * LIM)) * SIZE;
const py = (v: number) => ((LIM - v) / (2 * LIM)) * SIZE;
const CELLS = 28;
const LR = 0.5;
const f3 = (v: number) => v.toFixed(3);

export function XorExplorer() {
  const id = useId();
  const [mode, setMode] = useState<Mode>('network');
  const [H, setH] = useState(3);
  const [act, setAct] = useState<Act>('tanh');
  const [net, setNet] = useState<Net>(() => initNet(3, 'tanh'));
  const [perc, setPerc] = useState<Perceptron>(newPerceptron);
  const [sel, setSel] = useState(20);

  const restart = (h = H, a = act) => {
    setNet(initNet(h, a));
    setPerc(newPerceptron());
  };
  const train = (n: number) => setNet((s) => {
    let t = s;
    for (let i = 0; i < n; i++) t = step(t, LR);
    return t;
  });
  const epochs = (n: number) => setPerc((p) => {
    let t = p;
    for (let i = 0; i < n; i++) t = perceptronEpoch(t);
    return t;
  });

  const { loss, acc } = lossAcc(net);
  const pAcc = perceptronAccuracy(perc);
  const grid = useMemo(() => {
    if (mode !== 'network') return [];
    const cells: { x: number; y: number; p: number }[] = [];
    for (let i = 0; i < CELLS; i++)
      for (let j = 0; j < CELLS; j++) {
        const x = -LIM + ((i + 0.5) / CELLS) * 2 * LIM;
        const y = -LIM + ((j + 0.5) / CELLS) * 2 * LIM;
        cells.push({ x, y, p: forward(net, [x, y]).p });
      }
    return cells;
  }, [net, mode]);
  const fw = forward(net, XOR_X[sel]);

  // perceptron line w0 x + w1 y + b = 0, clipped to the plot
  const line = (() => {
    const [w0, w1] = perc.w;
    const b = perc.b;
    if (w0 === 0 && w1 === 0) return null;
    if (Math.abs(w1) > Math.abs(w0)) return [[-LIM, (-b - w0 * -LIM) / w1], [LIM, (-b - w0 * LIM) / w1]];
    return [[(-b - w1 * -LIM) / w0, -LIM], [(-b - w1 * LIM) / w0, LIM]];
  })();

  let note: string;
  if (mode === 'perceptron') {
    note = perc.epochs === 0
      ? 'A perceptron draws one straight line and moves it towards every point it gets wrong. Run some epochs.'
      : `After ${perc.epochs} epoch${perc.epochs === 1 ? '' : 's'} the line still makes ${perc.mistakes[perc.mistakes.length - 1]} mistakes per pass and keeps jumping around. Accuracy: ${(pAcc * 100).toFixed(1)}%. No straight line can put the top-left and bottom-right clusters on one side and the other two on the other, so the rule never settles.`;
  } else if (net.steps === 0) {
    note = `A network with ${H} hidden unit${H === 1 ? '' : 's'} (${act}) and a sigmoid output. The weights start small and fixed. Train it.`;
  } else if (act === 'linear') {
    note = `With a linear hidden layer, the whole network is still one straight line (a linear function of a linear function is linear), so accuracy is stuck at ${(acc * 100).toFixed(1)}%. Switch to tanh or ReLU.`;
  } else if (acc === 1) {
    note = `Solved: ${(acc * 100).toFixed(0)}% accuracy, loss ${f3(loss)}. Each hidden unit draws its own line; the output unit combines them into a region no single line could make.`;
  } else {
    note = `After ${net.steps} steps: accuracy ${(acc * 100).toFixed(1)}%, loss ${f3(loss)}. ${H === 2 && net.steps >= 300 ? 'Two units are enough in theory, but from this start gradient descent gets stuck in a poor solution. Try 3 units.' : 'Keep training.'}`;
  }

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">
        Forty points in an XOR pattern: circles (class 0) sit bottom-left and top-right, squares (class 1) top-left and bottom-right. Can one straight line separate them?
      </p>
      <div className="mt-3 flex flex-wrap gap-4 text-sm" role="radiogroup" aria-label="Model">
        <label className="flex items-center gap-2">
          <input type="radio" name={`${id}-mode`} checked={mode === 'perceptron'} onChange={() => setMode('perceptron')} className="accent-fd-primary" />
          Single perceptron
        </label>
        <label className="flex items-center gap-2">
          <input type="radio" name={`${id}-mode`} checked={mode === 'network'} onChange={() => setMode('network')} className="accent-fd-primary" />
          Network with a hidden layer
        </label>
      </div>
      <div className="mt-3 grid gap-4 sm:grid-cols-[minmax(0,18rem)_1fr]">
        <div>
          <svg viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label="XOR points and the model's decision regions" className="w-full rounded border border-fd-border bg-fd-background">
            {grid.map((c, i) => (
              <rect key={i} x={px(c.x) - SIZE / CELLS / 2} y={py(c.y) - SIZE / CELLS / 2} width={SIZE / CELLS + 0.5} height={SIZE / CELLS + 0.5} fill={c.p > 0.5 ? 'var(--color-fd-primary)' : 'var(--color-fd-muted-foreground)'} fillOpacity={0.08 + Math.abs(c.p - 0.5) * 0.4} />
            ))}
            {mode === 'perceptron' && line && (
              <line x1={px(line[0][0])} y1={py(line[0][1])} x2={px(line[1][0])} y2={py(line[1][1])} stroke="var(--color-fd-primary)" strokeWidth={2} />
            )}
            <line x1={0} x2={SIZE} y1={py(0)} y2={py(0)} stroke="var(--color-fd-border)" />
            <line y1={0} y2={SIZE} x1={px(0)} x2={px(0)} stroke="var(--color-fd-border)" />
            {XOR_X.map(([x, y], i) =>
              XOR_Y[i] === 0 ? (
                <circle key={i} cx={px(x)} cy={py(y)} r={i === sel ? 6 : 4} fill="var(--color-fd-background)" stroke="var(--color-fd-foreground)" strokeWidth={i === sel ? 2.5 : 1.5} onClick={() => setSel(i)} />
              ) : (
                <rect key={i} x={px(x) - (i === sel ? 6 : 4)} y={py(y) - (i === sel ? 6 : 4)} width={i === sel ? 12 : 8} height={i === sel ? 12 : 8} fill="var(--color-fd-primary)" stroke="var(--color-fd-foreground)" strokeWidth={i === sel ? 2 : 0} onClick={() => setSel(i)} />
              ),
            )}
          </svg>
          {mode === 'network' ? (
            <div className="mt-3 space-y-2 text-sm">
              <div className="flex flex-wrap items-center gap-3" role="radiogroup" aria-label="Hidden units">
                <span>Hidden units</span>
                {[2, 3, 4, 8].map((h) => (
                  <label key={h} className="flex items-center gap-1">
                    <input type="radio" name={`${id}-h`} checked={H === h} onChange={() => { setH(h); restart(h, act); }} className="accent-fd-primary" />
                    {h}
                  </label>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-3" role="radiogroup" aria-label="Hidden activation">
                <span>Activation</span>
                {(['tanh', 'relu', 'linear'] as Act[]).map((a) => (
                  <label key={a} className="flex items-center gap-1">
                    <input type="radio" name={`${id}-act`} checked={act === a} onChange={() => { setAct(a); restart(H, a); }} className="accent-fd-primary" />
                    {a === 'relu' ? 'ReLU' : a}
                  </label>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => train(100)} className="rounded border border-fd-border px-3 py-1 hover:bg-fd-accent">Train 100 steps</button>
                <button type="button" onClick={() => train(1000)} className="rounded border border-fd-border px-3 py-1 hover:bg-fd-accent">Train 1,000 steps</button>
                <button type="button" onClick={() => restart()} className="rounded border border-fd-border px-3 py-1 hover:bg-fd-accent">Start over</button>
              </div>
            </div>
          ) : (
            <div className="mt-3 flex flex-wrap gap-2 text-sm">
              <button type="button" onClick={() => epochs(1)} className="rounded border border-fd-border px-3 py-1 hover:bg-fd-accent">One epoch</button>
              <button type="button" onClick={() => epochs(20)} className="rounded border border-fd-border px-3 py-1 hover:bg-fd-accent">20 epochs</button>
              <button type="button" onClick={() => setPerc(newPerceptron())} className="rounded border border-fd-border px-3 py-1 hover:bg-fd-accent">Start over</button>
            </div>
          )}
        </div>
        <div className="min-w-0 text-sm">
          <dl className="m-0 grid grid-cols-3 gap-3 font-mono tabular-nums">
            <div>
              <dt className="font-sans text-xs text-fd-muted-foreground">{mode === 'network' ? 'Steps' : 'Epochs'}</dt>
              <dd className="m-0 text-base" data-testid="count">{mode === 'network' ? net.steps : perc.epochs}</dd>
            </div>
            <div>
              <dt className="font-sans text-xs text-fd-muted-foreground">Accuracy</dt>
              <dd className="m-0 text-base" data-testid="acc">{((mode === 'network' ? acc : pAcc) * 100).toFixed(1)}%</dd>
            </div>
            {mode === 'network' && (
              <div>
                <dt className="font-sans text-xs text-fd-muted-foreground">Loss (BCE)</dt>
                <dd className="m-0 text-base" data-testid="loss">{f3(loss)}</dd>
              </div>
            )}
          </dl>
          {mode === 'network' && (
            <div className="mt-3">
              <p className="m-0 text-xs text-fd-muted-foreground">
                Forward pass for the highlighted point at ({XOR_X[sel][0]}, {XOR_X[sel][1]}), class {XOR_Y[sel]}. Click a point or choose one:
              </p>
              <label htmlFor={`${id}-pt`} className="mt-1 flex items-center gap-2 text-xs">
                <span>Point</span>
                <select id={`${id}-pt`} value={sel} onChange={(e) => setSel(Number(e.currentTarget.value))} className="rounded border border-fd-border bg-fd-background px-1 py-0.5">
                  {XOR_X.map(([x, y], i) => (
                    <option key={i} value={i}>{i + 1}: ({x}, {y}), class {XOR_Y[i]}</option>
                  ))}
                </select>
              </label>
              <table className="mt-1 w-full text-left font-mono text-xs tabular-nums" data-testid="forward">
                <thead>
                  <tr className="font-sans text-fd-muted-foreground">
                    <th className="font-normal">Unit</th>
                    <th className="font-normal">z = w·x + b</th>
                    <th className="font-normal">{act === 'relu' ? 'ReLU' : act}(z)</th>
                    <th className="font-normal">× output weight</th>
                  </tr>
                </thead>
                <tbody>
                  {fw.h.map((h, j) => (
                    <tr key={j}>
                      <td>h{j + 1}</td>
                      <td>{f3(fw.z1[j])}</td>
                      <td>{f3(h)}</td>
                      <td>{f3(h * net.w2[j])}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="m-0 mt-1 font-mono text-xs tabular-nums">
                logit = sum + {f3(net.b2)} = {f3(fw.z)}; p = sigmoid(logit) = <span data-testid="p">{f3(fw.p)}</span> → class {fw.p > 0.5 ? 1 : 0}
              </p>
            </div>
          )}
          {mode === 'perceptron' && perc.epochs > 0 && (
            <p className="m-0 mt-3 text-xs">
              Mistakes in each epoch: <span className="font-mono tabular-nums" data-testid="mistakes">{perc.mistakes.slice(-20).join(', ')}</span>
            </p>
          )}
        </div>
      </div>
      <figcaption role="status" aria-live="polite" className="mt-3 text-sm">
        {note}
      </figcaption>
    </figure>
  );
}
