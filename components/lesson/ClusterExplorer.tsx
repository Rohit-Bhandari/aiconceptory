'use client';

import { useId, useMemo, useState } from 'react';
import { BLOBS, CLUSTER_MOONS } from '@/lib/unsupervised-data';
import { type P, assign, dbscan, inertia, kmeansPlusPlus, update } from '@/lib/clustering';
import { rng } from '@/lib/tree';

const SIZE = 300;
const PAD = 8;
const px = (x: number) => PAD + (x / 10) * (SIZE - 2 * PAD);
const py = (y: number) => PAD + ((10 - y) / 10) * (SIZE - 2 * PAD);
const PALETTE = ['#d9480f', '#2b8a3e', '#1971c2', '#ae3ec9', '#e8a33d', '#0c8599', '#c2255c', '#5c940d', '#495057', '#8b5a2b'];
const color = (l: number) => (l < 0 ? 'var(--color-fd-muted-foreground)' : PALETTE[l % PALETTE.length]);

type Data = 'blobs' | 'moons';
type Method = 'kmeans' | 'dbscan';
type Start = 'pp' | 'first';
type KState = { centres: P[]; labels: number[] | null; next: 'assign' | 'move'; iter: number; done: boolean };

function freshState(X: P[], k: number, start: Start, seed: number): KState {
  const centres = start === 'first' ? X.slice(0, k) : kmeansPlusPlus(X, k, rng(seed));
  return { centres: centres.map((c) => [...c] as P), labels: null, next: 'assign', iter: 0, done: false };
}

function step(X: P[], s: KState): KState {
  if (s.done) return s;
  if (s.next === 'assign') {
    const labels = assign(X, s.centres);
    const unchanged = s.labels !== null && labels.every((l, i) => l === s.labels![i]);
    return { ...s, labels, next: 'move', done: unchanged };
  }
  return { ...s, centres: update(X, s.labels!, s.centres), next: 'assign', iter: s.iter + 1 };
}

export function ClusterExplorer() {
  const id = useId();
  const [data, setData] = useState<Data>('blobs');
  const [method, setMethod] = useState<Method>('kmeans');
  const [k, setK] = useState(3);
  const [start, setStart] = useState<Start>('pp');
  const [seed, setSeed] = useState(4);
  const [eps, setEps] = useState(0.9);
  const [minSamples, setMinSamples] = useState(4);
  const X = data === 'blobs' ? BLOBS : CLUSTER_MOONS;
  const [ks, setKs] = useState<KState>(() => freshState(BLOBS, 3, 'pp', 4));

  const reset = (opts: Partial<{ data: Data; k: number; start: Start; seed: number }>) => {
    const d = opts.data ?? data;
    const nk = opts.k ?? k;
    const ns = opts.start ?? start;
    const nseed = opts.seed ?? seed;
    setKs(freshState(d === 'blobs' ? BLOBS : CLUSTER_MOONS, nk, ns, nseed));
  };

  const db = useMemo(() => dbscan(X, eps, minSamples), [X, eps, minSamples]);
  const wcss = ks.labels ? inertia(X, ks.labels, ks.centres) : null;

  let note: string;
  if (method === 'dbscan') {
    const noise = db.labels.filter((l) => l < 0).length;
    note = `DBSCAN found ${db.clusters} cluster${db.clusters === 1 ? '' : 's'} and ${noise} noise point${noise === 1 ? '' : 's'} (grey crosses). Large dots are core points: at least ${minSamples} points, themselves included, within ${eps.toFixed(2)}. ${
      db.clusters > 3 ? 'The radius is too small: the moons break into fragments. Make it larger.' : db.clusters === 1 ? 'The radius is so large that everything joins one cluster. Make it smaller.' : 'Clusters follow the dense regions, whatever their shape.'
    }`;
  } else if (!ks.labels) note = `Start: ${k} centres (black rings) ${start === 'pp' ? 'chosen by k-means++, spread out on purpose' : 'placed on the first data points, all in one corner'}. Press Step to assign every point to its nearest centre.`;
  else if (ks.done)
    note = `Converged after ${ks.iter} moves: no point changed cluster. Within-cluster sum of squares ${wcss!.toFixed(1)}. ${
      data === 'moons' ? 'k-means cuts the moons with a straight boundary: it can only make round, convex clusters. Try DBSCAN.' : wcss! > 200 ? 'This is a poor local minimum: two blobs share a centre. A different start fixes it, which is why k-means is run several times.' : 'Try a bad start ("first k points") to see k-means get stuck.'
    }`;
  else note = ks.next === 'move' ? `Each point now belongs to its nearest centre. Press Step to move every centre to the mean of its points.` : `Centres moved (move ${ks.iter}). Press Step to reassign the points; sum of squares ${wcss!.toFixed(1)}.`;

  const labels = method === 'dbscan' ? db.labels : ks.labels;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">
        Watch k-means alternate between its two steps, then compare it with DBSCAN on shapes k-means cannot handle.
      </p>
      <div className="mt-3 grid gap-4 sm:grid-cols-[minmax(0,20rem)_1fr]">
        <div>
          <svg viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={`${method === 'kmeans' ? 'k-means' : 'DBSCAN'} clusters on the ${data === 'blobs' ? 'three blobs' : 'two moons'} data`} className="w-full rounded border border-fd-border bg-fd-background">
            {X.map(([x, y], i) => {
              const l = labels ? labels[i] : -2;
              if (method === 'dbscan' && l === -1)
                return (
                  <g key={i} stroke="var(--color-fd-muted-foreground)" strokeWidth={1.4}>
                    <line x1={px(x) - 3} y1={py(y) - 3} x2={px(x) + 3} y2={py(y) + 3} />
                    <line x1={px(x) - 3} y1={py(y) + 3} x2={px(x) + 3} y2={py(y) - 3} />
                  </g>
                );
              const r = method === 'dbscan' && db.core[i] ? 4 : 3;
              return <circle key={i} cx={px(x)} cy={py(y)} r={r} fill={l === -2 ? 'var(--color-fd-muted-foreground)' : color(l)} fillOpacity={0.85} />;
            })}
            {method === 'kmeans' &&
              ks.centres.map(([x, y], j) => (
                <g key={j}>
                  <circle cx={px(x)} cy={py(y)} r={8} fill="none" stroke="var(--color-fd-foreground)" strokeWidth={2.5} />
                  <circle cx={px(x)} cy={py(y)} r={4} fill={ks.labels ? color(j) : 'var(--color-fd-foreground)'} />
                </g>
              ))}
          </svg>
          <div className="mt-3 flex flex-wrap gap-4 text-sm" role="radiogroup" aria-label="Data">
            {(['blobs', 'moons'] as const).map((d) => (
              <label key={d} className="flex items-center gap-2">
                <input type="radio" name={`${id}-data`} checked={data === d} onChange={() => { setData(d); reset({ data: d }); }} className="accent-fd-primary" />
                <span>{d === 'blobs' ? 'Three blobs' : 'Two moons'}</span>
              </label>
            ))}
          </div>
          <div className="mt-2 flex flex-wrap gap-4 text-sm" role="radiogroup" aria-label="Method">
            {(['kmeans', 'dbscan'] as const).map((m) => (
              <label key={m} className="flex items-center gap-2">
                <input type="radio" name={`${id}-method`} checked={method === m} onChange={() => setMethod(m)} className="accent-fd-primary" />
                <span>{m === 'kmeans' ? 'k-means' : 'DBSCAN'}</span>
              </label>
            ))}
          </div>
        </div>
        <div className="min-w-0 text-sm">
          {method === 'kmeans' ? (
            <>
              <label htmlFor={`${id}-k`} className="flex items-center gap-2">
                <span className="w-24">Clusters k</span>
                <input id={`${id}-k`} type="range" min={2} max={5} value={k} onChange={(e) => { const v = Number(e.currentTarget.value); setK(v); reset({ k: v }); }} className="min-w-0 flex-1 accent-fd-primary" />
                <span className="w-6 text-right font-mono tabular-nums">{k}</span>
              </label>
              <label htmlFor={`${id}-start`} className="mt-2 flex items-center gap-2">
                <span className="w-24">Start</span>
                <select id={`${id}-start`} value={start} onChange={(e) => { const v = e.currentTarget.value as Start; setStart(v); reset({ start: v }); }} className="rounded border border-fd-border bg-fd-background px-2 py-1">
                  <option value="pp">k-means++</option>
                  <option value="first">First k points</option>
                </select>
              </label>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" onClick={() => setKs((s) => step(X, s))} disabled={ks.done} className="rounded border border-fd-border px-3 py-1 hover:bg-fd-accent disabled:opacity-50">
                  Step
                </button>
                <button type="button" onClick={() => setKs((s) => { let t = s; for (let i = 0; i < 200 && !t.done; i++) t = step(X, t); return t; })} disabled={ks.done} className="rounded border border-fd-border px-3 py-1 hover:bg-fd-accent disabled:opacity-50">
                  Run to the end
                </button>
                <button type="button" onClick={() => { const s = seed + 1; setSeed(s); setStart('pp'); reset({ seed: s, start: 'pp' }); }} className="rounded border border-fd-border px-3 py-1 hover:bg-fd-accent">
                  New random start
                </button>
              </div>
              <dl className="m-0 mt-3 grid grid-cols-2 gap-3 font-mono tabular-nums">
                <div>
                  <dt className="font-sans text-xs text-fd-muted-foreground">Moves of the centres</dt>
                  <dd className="m-0 text-base" data-testid="iter">{ks.iter}</dd>
                </div>
                <div>
                  <dt className="font-sans text-xs text-fd-muted-foreground">Within-cluster sum of squares</dt>
                  <dd className="m-0 text-base" data-testid="wcss">{wcss === null ? '–' : wcss.toFixed(1)}</dd>
                </div>
              </dl>
            </>
          ) : (
            <>
              <label htmlFor={`${id}-eps`} className="flex items-center gap-2">
                <span className="w-28">Radius (eps)</span>
                <input id={`${id}-eps`} type="range" min={0.3} max={2} step={0.05} value={eps} onChange={(e) => setEps(Number(e.currentTarget.value))} className="min-w-0 flex-1 accent-fd-primary" />
                <span className="w-10 text-right font-mono tabular-nums">{eps.toFixed(2)}</span>
              </label>
              <label htmlFor={`${id}-ms`} className="mt-2 flex items-center gap-2">
                <span className="w-28">Min samples</span>
                <input id={`${id}-ms`} type="range" min={2} max={10} value={minSamples} onChange={(e) => setMinSamples(Number(e.currentTarget.value))} className="min-w-0 flex-1 accent-fd-primary" />
                <span className="w-10 text-right font-mono tabular-nums">{minSamples}</span>
              </label>
              <dl className="m-0 mt-3 grid grid-cols-2 gap-3 font-mono tabular-nums">
                <div>
                  <dt className="font-sans text-xs text-fd-muted-foreground">Clusters</dt>
                  <dd className="m-0 text-base" data-testid="db-clusters">{db.clusters}</dd>
                </div>
                <div>
                  <dt className="font-sans text-xs text-fd-muted-foreground">Noise points</dt>
                  <dd className="m-0 text-base" data-testid="db-noise">{db.labels.filter((l) => l < 0).length}</dd>
                </div>
              </dl>
            </>
          )}
        </div>
      </div>
      <figcaption role="status" aria-live="polite" className="mt-3 text-sm">
        {note}
      </figcaption>
    </figure>
  );
}
