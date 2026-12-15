'use client';

import { useEffect, useId, useMemo, useState } from 'react';
import {
  EVAL_EVERY,
  LEARNING_RATES,
  OPTIMISERS,
  SCHEDULES,
  STEPS,
  WEIGHT_DECAYS,
  train,
  type Optimiser,
  type RunResult,
  type Schedule,
} from '@/lib/optim-schedules';

const W = 320;
const H = 150;
const X0 = 34;
const sx = (t: number) => X0 + (t / STEPS) * (W - X0 - 8);
const LOSS_MAX = 1;
const sy = (v: number, max: number) => 8 + (1 - Math.min(Math.max(v, 0), max) / max) * (H - 30);
const fmt = (v: number) => (Number.isFinite(v) ? v.toFixed(3) : 'NaN');
const lrLabel = (v: number) => String(v);

interface Pinned {
  label: string;
  run: RunResult;
}

function Chart({ kind, run, pinned, peak }: { kind: 'lr' | 'loss'; run: RunResult; pinned: Pinned | null; peak: number }) {
  const max = kind === 'lr' ? peak : LOSS_MAX;
  const pts = (r: RunResult) =>
    kind === 'lr'
      ? r.lr.map((v, t) => `${sx(t)},${sy(v, max)}`).join(' ')
      : r.loss
          .map((v, i) => (Number.isFinite(v) ? `${sx(i * EVAL_EVERY)},${sy(v, max)}` : null))
          .filter(Boolean)
          .join(' ');
  const ticks = kind === 'lr' ? [0, max / 2, max] : [0, 0.25, 0.5, 0.75, 1];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={kind === 'lr' ? 'Learning rate at each step' : 'Training loss during training'} className="w-full rounded border border-fd-border bg-fd-background">
      {ticks.map((v) => (
        <g key={v}>
          <line x1={X0} x2={W - 8} y1={sy(v, max)} y2={sy(v, max)} stroke="var(--color-fd-border)" />
          <text x={X0 - 4} y={sy(v, max) + 4} fontSize={10} textAnchor="end" fill="var(--color-fd-muted-foreground)">
            {kind === 'lr' ? Number(v.toPrecision(2)) : v}
          </text>
        </g>
      ))}
      {kind === 'loss' && (
        <text x={W - 10} y={sy(Math.LN2, max) - 3} fontSize={10} textAnchor="end" fill="var(--color-fd-muted-foreground)">
          0.693 = guessing
        </text>
      )}
      {[0, 250, 500].map((t) => (
        <text key={t} x={sx(t)} y={H - 6} fontSize={10} textAnchor={t === 0 ? 'start' : t === 500 ? 'end' : 'middle'} fill="var(--color-fd-muted-foreground)">
          {t}
        </text>
      ))}
      {pinned && <polyline points={pts(pinned.run)} fill="none" stroke="var(--color-fd-muted-foreground)" strokeWidth={1.6} strokeDasharray="5 3" />}
      <polyline points={pts(run)} fill="none" stroke="var(--color-fd-primary)" strokeWidth={2} />
    </svg>
  );
}

const INTRO = `A small network (2 inputs, two hidden layers of 16 tanh units) learns the two-moons data from lesson 3.3 in mini-batches of 10 for ${STEPS} steps. Pick an optimiser, a peak learning rate, weight decay and a schedule.`;

/**
 * Training runs in the browser after the page loads. The server does not pre-render the numbers,
 * because at high learning rates tiny floating-point differences between JavaScript engines grow
 * during training, and server and browser would show slightly different results.
 */
export function ScheduleExplorer() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (mounted) return <Explorer />;
  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">{INTRO}</p>
      <p role="status" className="m-0 mt-3 text-sm text-fd-muted-foreground">
        Training the network…
      </p>
    </figure>
  );
}

function Explorer() {
  const id = useId();
  const [optimiser, setOptimiser] = useState<Optimiser>('adam');
  const [schedule, setSchedule] = useState<Schedule>('constant');
  const [lr, setLr] = useState(0.1);
  const [wd, setWd] = useState(0);
  const [pinned, setPinned] = useState<Pinned | null>(null);
  const runs = useMemo(() => {
    const base = { optimiser, lr, weightDecay: wd, schedule };
    const i = LEARNING_RATES.indexOf(lr);
    return {
      run: train(base),
      // neighbouring runs, so the message can say what would actually help
      up: i < LEARNING_RATES.length - 1 ? train({ ...base, lr: LEARNING_RATES[i + 1] }) : null,
      down: i > 0 ? train({ ...base, lr: LEARNING_RATES[i - 1] }) : null,
      noDecay: wd > 0 ? train({ ...base, weightDecay: 0 }) : null,
      decayed: schedule === 'constant' ? train({ ...base, schedule: 'warmcos' }) : null,
    };
  }, [optimiser, lr, wd, schedule]);
  const { run, up, down, noDecay, decayed } = runs;
  const optLabel = OPTIMISERS.find((o) => o.id === optimiser)!.label;
  const schLabel = SCHEDULES.find((s) => s.id === schedule)!.label;
  const label = `${optLabel}, lr ${lr}, ${schLabel.toLowerCase()}${wd ? `, decay ${wd}` : ''}`;
  const final = run.finalLoss;
  const peakLoss = Math.max(...run.loss.filter(Number.isFinite));
  const peak = Math.max(lr, pinned ? Math.max(...pinned.run.lr) : 0);
  const i = LEARNING_RATES.indexOf(lr);
  const better = (r: RunResult | null, margin: number) => r !== null && Number.isFinite(r.finalLoss) && (!Number.isFinite(final) || r.finalLoss < final - margin);
  const stuck = !Number.isFinite(final) || final > 0.68;
  const spiky = stuck || peakLoss > Math.max(1, run.loss[0] + 0.2);

  const pct = (r: RunResult) => `${(r.testAccuracy * 100).toFixed(1)}%`;
  // decay is judged on test accuracy: it is meant to raise the training loss a little
  const decayCosts = noDecay !== null && noDecay.finalLoss < 0.6 && Number.isFinite(noDecay.finalLoss) && (!Number.isFinite(final) || final > noDecay.finalLoss + 0.05);

  let verdict: string;
  if (decayCosts && final > 0.4) {
    verdict =
      optimiser === 'adamw'
        ? `Decay too strong for this peak: each step AdamW shrinks every weight by lr × decay = ${Number((lr * wd).toPrecision(2))}. Training loss ${fmt(final)} (without decay ${fmt(noDecay!.finalLoss)}), test accuracy ${pct(run)} (without decay ${pct(noDecay!)}). Use a smaller decay or a lower peak.`
        : `${stuck ? 'Stuck at guessing' : 'Over-regularised'}: weight decay added to the gradient (L2) pulls the weights towards zero so hard that the boundary stays almost straight. Training loss ${fmt(final)} (without decay ${fmt(noDecay!.finalLoss)}), test accuracy ${pct(run)} (without decay ${pct(noDecay!)}).${optimiser === 'adam' ? ' Inside Adam the decay term is rescaled like a gradient, so weights with small gradients are shrunk hardest.' : ''} AdamW applies decay directly to the weights instead: switch to it and compare.`;
  } else if (decayCosts && final <= 0.35 && run.testAccuracy >= noDecay!.testAccuracy - 0.005) {
    verdict = `Regularising: weight decay raises the training loss to ${fmt(final)} (${fmt(noDecay!.finalLoss)} without it), but test accuracy is ${pct(run)} against ${pct(noDecay!)}. That is the point of decay: a slightly worse fit to the training data that generalises at least as well.`;
  } else if (spiky) {
    verdict = `Too high: the steps overshoot and the loss jumps as high as ${fmt(peakLoss)}, ending at ${fmt(final)}.${better(down, 0.03) ? ` Lowering the peak to ${LEARNING_RATES[i - 1]} ends at ${fmt(down!.finalLoss)}.` : ' Lower the peak.'}${schedule === 'constant' && better(decayed, 0.03) ? ` Warm-up + cosine with the same peak ends at ${fmt(decayed!.finalLoss)}.` : ''}`;
  } else if (decayCosts) {
    verdict = `Decay is holding it back: training loss ${fmt(final)} against ${fmt(noDecay!.finalLoss)} without decay, test accuracy ${pct(run)} against ${pct(noDecay!)}.${optimiser === 'adamw' ? ' Try a smaller decay.' : ' Try a smaller decay, or AdamW.'}`;
  } else if (better(up, 0.03) || (final > 0.38 && !better(down, 0))) {
    verdict = `Too low: after ${STEPS} steps the loss is still ${fmt(final)}.${better(up, 0) ? ` Raising the peak to ${LEARNING_RATES[i + 1]} ends at ${fmt(up!.finalLoss)}.` : ' Raise the learning rate.'}`;
  } else if (better(decayed, 0.03)) {
    verdict = `Noisy plateau: at a constant rate, each mini-batch keeps kicking the weights around and the loss stalls at ${fmt(final)}. With the same peak, warm-up + cosine decay would end at ${fmt(decayed!.finalLoss)}. Pin this run, switch the schedule and compare.`;
  } else if (better(down, 0.03)) {
    verdict = `A little high: the loss ends at ${fmt(final)}, and lowering the peak to ${LEARNING_RATES[i - 1]} ends at ${fmt(down!.finalLoss)}.`;
  } else {
    verdict = `Trains well: final training loss ${fmt(final)}, test accuracy ${pct(run)}. Neighbouring learning rates do no better. A lower training loss does not always mean a better test score on 100 noisy points: compare the two as you change settings.`;
  }

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">
        {INTRO}
      </p>
      <div className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
        <fieldset className="m-0 border-0 p-0">
          <legend className="text-xs text-fd-muted-foreground">Optimiser</legend>
          <div className="mt-1 flex flex-col gap-1">
            {OPTIMISERS.map((o) => (
              <label key={o.id} className="flex items-center gap-2">
                <input type="radio" name={`${id}-o`} checked={optimiser === o.id} onChange={() => setOptimiser(o.id)} className="accent-fd-primary" />
                {o.label}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="m-0 border-0 p-0">
          <legend className="text-xs text-fd-muted-foreground">Schedule</legend>
          <div className="mt-1 flex flex-col gap-1">
            {SCHEDULES.map((s) => (
              <label key={s.id} className="flex items-center gap-2">
                <input type="radio" name={`${id}-s`} checked={schedule === s.id} onChange={() => setSchedule(s.id)} className="accent-fd-primary" />
                {s.label}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="flex items-center gap-2">
          <span>Peak learning rate</span>
          <select value={lr} onChange={(e) => setLr(Number(e.currentTarget.value))} className="rounded border border-fd-border bg-fd-background px-2 py-1">
            {LEARNING_RATES.map((v) => (
              <option key={v} value={v}>
                {lrLabel(v)}
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2">
          <span>Weight decay</span>
          <select value={wd} onChange={(e) => setWd(Number(e.currentTarget.value))} className="rounded border border-fd-border bg-fd-background px-2 py-1">
            {WEIGHT_DECAYS.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">{SCHEDULES.find((s) => s.id === schedule)!.note}.</p>

      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        <div>
          <Chart kind="lr" run={run} pinned={pinned} peak={peak} />
          <p className="m-0 mt-1 text-xs text-fd-muted-foreground">Learning rate at each step.</p>
        </div>
        <div>
          <Chart kind="loss" run={run} pinned={pinned} peak={peak} />
          <p className="m-0 mt-1 text-xs text-fd-muted-foreground">Loss on all 100 training points, measured every {EVAL_EVERY} steps (values above 1 sit on the top edge).</p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
        <dl className="m-0 flex gap-4 font-mono tabular-nums">
          <div>
            <dt className="font-sans text-xs text-fd-muted-foreground">Final training loss</dt>
            <dd className="m-0" data-testid="final-loss">{fmt(final)}</dd>
          </div>
          <div>
            <dt className="font-sans text-xs text-fd-muted-foreground">Test accuracy (400 points)</dt>
            <dd className="m-0" data-testid="test-acc">{(run.testAccuracy * 100).toFixed(1)}%</dd>
          </div>
        </dl>
        <button type="button" onClick={() => setPinned({ label, run })} className="rounded border border-fd-border px-3 py-1 hover:bg-fd-accent">
          Pin this run
        </button>
        {pinned && (
          <button type="button" onClick={() => setPinned(null)} className="rounded border border-fd-border px-3 py-1 hover:bg-fd-accent">
            Clear pinned run
          </button>
        )}
      </div>
      {pinned && (
        <p className="m-0 mt-1 text-xs text-fd-muted-foreground" data-testid="pinned">
          Dashed: {pinned.label} (final loss {fmt(pinned.run.finalLoss)}).
        </p>
      )}
      <figcaption role="status" aria-live="polite" className="mt-3 text-sm">
        {verdict}
      </figcaption>
    </figure>
  );
}
