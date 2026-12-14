'use client';

import { useId, useMemo, useState } from 'react';
import {
  FILMS,
  FILM_GENRES,
  KIND,
  LAMBDAS,
  MU,
  RATINGS,
  TEST_CELLS,
  TRAIN_CELLS,
  USERS,
  initFactors,
  predict,
  recommend,
  rmse,
  sweep,
  type Factors,
} from '@/lib/recsys';

const SHORT = ['Steel', 'Turbo', 'Rainy', 'Summer', 'Pets', 'Cold'];
const fmt = (x: number) => x.toFixed(2);

export function RecommenderExplorer() {
  const id = useId();
  const [k, setK] = useState(2);
  const [lamIdx, setLamIdx] = useState(1);
  const [f, setF] = useState<Factors>(() => initFactors(2));
  const [user, setUser] = useState(1);
  const lam = LAMBDAS[lamIdx];

  const restart = (nk = k) => setF(initFactors(nk));
  const trainErr = rmse(f, TRAIN_CELLS);
  const testErr = rmse(f, TEST_CELLS);
  const recs = useMemo(() => recommend(f, user), [f, user]);
  const top = recs[0];
  const dotTop = top ? f.P[user].reduce((s, v, j) => s + v * f.Q[top.film][j], 0) : 0;

  let note: string;
  if (f.sweeps === 0) {
    note = `The user and film vectors start small, so every prediction is close to the average training rating, ${fmt(MU)}. Press "One sweep": each sweep refits every user's vector with the films fixed, then every film's vector with the users fixed.`;
  } else if (lamIdx >= 4) {
    note = `Strong regularisation (λ = ${lam}) pulls every vector towards zero, so predictions sink towards the average and both errors stay high (training ${fmt(trainErr)}, test ${fmt(testErr)}): underfitting.`;
  } else if (k === 1) {
    note = `One factor can place each person and film only on a single taste scale. Training error stays at ${fmt(trainErr)} and test error at ${fmt(testErr)}: underfitting. Try 2 factors.`;
  } else if (trainErr < 0.1 && testErr > 1) {
    note = `Overfitting: with ${k} factors and little regularisation the model reproduces the training ratings almost exactly (error ${fmt(trainErr)}) but misses the held-back ones (error ${fmt(testErr)}). Raise λ, use fewer factors, or stop earlier: after about 10 sweeps the test error was lower.`;
  } else {
    note = `After ${f.sweeps} sweep${f.sweeps === 1 ? '' : 's'}: training error ${fmt(trainErr)}, test error ${fmt(testErr)}. Nobody told the model about genres, yet the map below sorts the films into tastes, such as action against romance and light against dark.`;
  }

  // map of the first two factors
  const pts = [...f.Q, ...f.P];
  const span = Math.max(0.5, ...pts.flatMap((p) => p.slice(0, 2).map(Math.abs))) * 1.15;
  const mx = (x: number) => 110 + (x / span) * 100;
  const my = (y: number) => 110 - (y / span) * 100;
  const has2 = k >= 2;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">
        Six people rated six films from 1 to 5. Grey cells are ratings the model learns from. Dashed cells are real ratings held back to test it (the true value is in brackets). The other cells were never rated: the model fills them in.
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
        <div className="flex items-center gap-3" role="radiogroup" aria-label="Factors">
          <span>Factors</span>
          {[1, 2, 3].map((n) => (
            <label key={n} className="flex items-center gap-1">
              <input type="radio" name={`${id}-k`} checked={k === n} onChange={() => { setK(n); restart(n); }} className="accent-fd-primary" />
              {n}
            </label>
          ))}
        </div>
        <label htmlFor={`${id}-lam`} className="flex items-center gap-2">
          <span>Regularisation λ</span>
          <input id={`${id}-lam`} type="range" min={0} max={LAMBDAS.length - 1} value={lamIdx} onChange={(e) => { setLamIdx(Number(e.currentTarget.value)); restart(); }} className="w-28 accent-fd-primary" />
          <span className="w-8 font-mono tabular-nums" data-testid="lam">{lam}</span>
        </label>
      </div>
      <div className="mt-2 flex flex-wrap gap-2 text-sm">
        <button type="button" onClick={() => setF((s) => sweep(s, lam))} className="rounded border border-fd-border px-3 py-1 hover:bg-fd-accent">
          One sweep
        </button>
        <button type="button" onClick={() => setF((s) => { let t = s; for (let i = 0; i < 100; i++) t = sweep(t, lam); return t; })} className="rounded border border-fd-border px-3 py-1 hover:bg-fd-accent">
          Train 100 sweeps
        </button>
        <button type="button" onClick={() => restart()} className="rounded border border-fd-border px-3 py-1 hover:bg-fd-accent">
          Start over
        </button>
      </div>

      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[19rem] border-separate border-spacing-1 text-center font-mono text-xs tabular-nums">
          <thead>
            <tr>
              <th className="w-10" />
              {FILMS.map((film, i) => (
                <th key={film} scope="col" title={`${film} (${FILM_GENRES[i]})`} className="font-sans font-normal text-fd-muted-foreground">
                  {SHORT[i]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {USERS.map((name, u) => (
              <tr key={name}>
                <th scope="row" className="text-left font-sans font-normal">{name}</th>
                {FILMS.map((film, i) => {
                  const kind = KIND[u][i];
                  const p = predict(f, u, i);
                  if (kind === 'train') {
                    return (
                      <td key={film} className="rounded bg-fd-muted py-1" data-testid={`cell-${u}-${i}`}>
                        {RATINGS[u][i]}
                      </td>
                    );
                  }
                  if (kind === 'test') {
                    return (
                      <td key={film} className="rounded border border-dashed border-fd-foreground/60 py-1" data-testid={`cell-${u}-${i}`}>
                        {p.toFixed(1)} <span className="text-fd-muted-foreground">({RATINGS[u][i]})</span>
                      </td>
                    );
                  }
                  return (
                    <td key={film} className="rounded py-1 italic text-fd-primary" data-testid={`cell-${u}-${i}`}>
                      {p.toFixed(1)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <dl className="m-0 mt-3 grid grid-cols-3 gap-3 font-mono text-sm tabular-nums">
        <div>
          <dt className="font-sans text-xs text-fd-muted-foreground">Sweeps</dt>
          <dd className="m-0 text-base" data-testid="sweeps">{f.sweeps}</dd>
        </div>
        <div>
          <dt className="font-sans text-xs text-fd-muted-foreground">Training error (RMSE)</dt>
          <dd className="m-0 text-base" data-testid="train">{fmt(trainErr)}</dd>
        </div>
        <div>
          <dt className="font-sans text-xs text-fd-muted-foreground">Test error (RMSE)</dt>
          <dd className="m-0 text-base" data-testid="test">{fmt(testErr)}</dd>
        </div>
      </dl>

      <div className="mt-4 grid gap-4 sm:grid-cols-[minmax(0,14rem)_1fr]">
        <div>
          <svg viewBox="0 0 220 220" role="img" aria-label={has2 ? 'Map of the first two learned factors for films and people' : 'One learned factor for films and people'} className="w-full rounded border border-fd-border bg-fd-background">
            <line x1={10} x2={210} y1={110} y2={110} stroke="var(--color-fd-border)" />
            {has2 && <line x1={110} x2={110} y1={10} y2={210} stroke="var(--color-fd-border)" />}
            {f.Q.map((q, i) => (
              <g key={FILMS[i]}>
                <rect x={mx(q[0]) - 3.5} y={(has2 ? my(q[1]) : 110) - 3.5} width={7} height={7} fill="var(--color-fd-primary)" />
                <text x={mx(q[0]) + 6} y={(has2 ? my(q[1]) : 110 - 6 - (i % 3) * 9) + 3} fontSize={9} fill="var(--color-fd-foreground)">{SHORT[i]}</text>
              </g>
            ))}
            {f.P.map((p, u) => (
              <g key={USERS[u]}>
                <circle cx={mx(p[0])} cy={has2 ? my(p[1]) : 110} r={u === user ? 5 : 3.5} fill={u === user ? 'var(--color-fd-foreground)' : 'var(--color-fd-muted-foreground)'} />
                <text x={mx(p[0])} y={has2 ? my(p[1]) + 13 : 110 + 14 + (u % 3) * 9} fontSize={9} textAnchor="middle" fill="var(--color-fd-muted-foreground)">{USERS[u]}</text>
              </g>
            ))}
          </svg>
          <p className="m-0 mt-1 text-xs text-fd-muted-foreground">
            Squares are films, dots are people. {has2 ? 'Axes are the first two learned factors: the model invents them, so they have no names.' : 'With one factor, everyone sits on a single line.'} A person rates a film highly when their vectors point the same way.
          </p>
        </div>
        <div className="min-w-0 text-sm">
          <label htmlFor={`${id}-user`} className="flex items-center gap-2">
            <span>Recommend for</span>
            <select id={`${id}-user`} value={user} onChange={(e) => setUser(Number(e.currentTarget.value))} className="rounded border border-fd-border bg-fd-background px-2 py-1">
              {USERS.map((name, u) => (
                <option key={name} value={u}>{name}</option>
              ))}
            </select>
          </label>
          <ol className="m-0 mt-2 list-decimal pl-5" data-testid="recs">
            {recs.map((r) => (
              <li key={r.film}>
                {FILMS[r.film]} <span className="text-fd-muted-foreground">({FILM_GENRES[r.film]})</span>: <span className="font-mono tabular-nums">{r.score.toFixed(2)}</span>
              </li>
            ))}
          </ol>
          {top && (
            <p className="m-0 mt-2 text-xs">
              Top pick for {USERS[user]}: average {fmt(f.mu)} + vector match {dotTop >= 0 ? '+' : '−'}{fmt(Math.abs(dotTop))} = {fmt(f.mu + dotTop)}
              {f.mu + dotTop > 5 || f.mu + dotTop < 1 ? `, kept within 1 to 5 as ${fmt(top.score)}` : ''}. {USERS[user]} has {KIND[user].filter((x) => x === 'train').length} ratings to learn from.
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
