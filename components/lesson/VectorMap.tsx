'use client';

import { useState } from 'react';
import data from '@/lib/data/vector-map.json';
import { searchAll, searchCells, searchGraph } from '@/lib/vector-map';

const WAYS = ['compare all', 'cells (IVF)', 'graph (HNSW)'];
const EFFORT = [[0], [1, 2, 3, 4, 5], [5, 10, 20, 40]];

export function VectorMap() {
  const [way, setWay] = useState(1);
  const [step, setStep] = useState([0, 0, 0]);
  const [question, setQuestion] = useState(0);
  const q = data.questions[question];
  const effort = EFFORT[way][step[way]];
  const truth = searchAll(data, q).best;
  const cells = way === 1 ? searchCells(data, q, effort) : null;
  const found = cells ?? (way === 2 ? searchGraph(data, q, effort) : searchAll(data, q));
  const compared = new Set(found.compared);
  const right = truth.filter((i) => found.best.includes(i)).length;
  const count = found.compared.length + (cells ? data.centers.length : 0);
  const button = 'rounded border border-fd-border px-2 py-0.5 tabular-nums hover:bg-fd-accent aria-pressed:border-fd-foreground aria-pressed:font-semibold';

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0">How to search</p>
      <div className="mt-1 flex flex-wrap gap-1" role="group" aria-label="How to search">
        {WAYS.map((w, i) => (
          <button key={w} type="button" aria-pressed={i === way} onClick={() => setWay(i)} className={button}>
            {w}
          </button>
        ))}
      </div>
      {way > 0 && (
        <>
          <p className="m-0 mt-3">{way === 1 ? 'Look into this many cells' : 'Remember this many points on the way'}</p>
          <div className="mt-1 flex flex-wrap gap-1" role="group" aria-label="Effort">
            {EFFORT[way].map((e, i) => (
              <button key={e} type="button" aria-pressed={i === step[way]} onClick={() => setStep(step.map((s, j) => (j === way ? i : s)))} className={button}>
                {e}
              </button>
            ))}
          </div>
        </>
      )}
      <p className="m-0 mt-3">Question</p>
      <div className="mt-1 flex flex-wrap gap-1" role="group" aria-label="Question">
        {data.questions.map((_, i) => (
          <button key={i} type="button" aria-pressed={i === question} onClick={() => setQuestion(i)} className={button}>
            {i + 1}
          </button>
        ))}
      </div>
      <svg viewBox="0 0 100 100" className="mt-3 block w-full max-w-md rounded bg-fd-muted" role="img" aria-label={`Map of 200 points. ${count} were compared with the question.`}>
        {way === 2 &&
          data.links.flatMap((l, i) =>
            l.filter((j) => j > i).map((j) => (
              <line key={`${i}-${j}`} x1={data.points[i][0]} y1={data.points[i][1]} x2={data.points[j][0]} y2={data.points[j][1]} className="stroke-fd-muted-foreground" strokeWidth={0.12} opacity={0.6} />
            )),
          )}
        {data.points.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={1} className={compared.has(i) ? '' : 'fill-fd-muted-foreground'} fill={compared.has(i) ? '#ea580c' : undefined} opacity={compared.has(i) ? 1 : 0.35} />
        ))}
        {way === 1 &&
          data.centers.map(([x, y], i) => (
            <rect key={i} x={x - 1.2} y={y - 1.2} width={2.4} height={2.4} fill={cells!.cells.includes(i) ? '#2563eb' : 'none'} stroke="#2563eb" strokeWidth={0.4} />
          ))}
        {truth.map((i) => (
          <circle key={i} cx={data.points[i][0]} cy={data.points[i][1]} r={2} fill="none" stroke={found.best.includes(i) ? '#15803d' : '#dc2626'} strokeWidth={0.6} />
        ))}
        {way === 2 && <circle cx={data.points[data.start][0]} cy={data.points[data.start][1]} r={2.2} fill="none" stroke="#2563eb" strokeWidth={0.6} />}
        <path d={`M${q[0] - 2} ${q[1] - 2}l4 4m0 -4l-4 4`} stroke="currentColor" strokeWidth={0.9} />
      </svg>
      <div role="status" data-testid="vector-map" className="mt-3 tabular-nums">
        <p className="m-0 text-lg font-semibold">
          {right} of the 5 nearest found, with {count} comparisons
        </p>
        <p className="m-0 mt-1">
          {way === 0
            ? 'Always right, but every point was compared.'
            : right === 5
              ? `Comparing everything would need 200 comparisons.`
              : way === 1
                ? 'The question lies near the border of a cell. The others live next door.'
                : 'The walk ended too early. A better path begins at a point that it has already forgotten.'}
        </p>
      </div>
      <p className="m-0 mt-3 text-xs text-fd-muted-foreground">
        ✕ is the question. Orange: compared. Green ring: one of the 5 nearest, found. Red ring: missed. {way === 1 ? 'Blue squares: centres of the 9 cells. They are compared, too.' : way === 2 ? 'Blue ring: start of the walk. Real HNSW has several floors; this is only the lowest one.' : ''} Real vectors have hundreds of
        numbers, not two.
      </p>
    </figure>
  );
}
