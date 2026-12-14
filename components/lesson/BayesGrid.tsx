'use client';

import { useId, useState } from 'react';
import { bayesTest } from '@/lib/bayes';

const PREVALENCES = [0.001, 0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5];
const PEOPLE = 1000;
const COLS = 40;

const pct = (x: number, digits = 1) => `${Number((x * 100).toFixed(digits))}%`;

const SICK_POS = 'var(--color-fd-primary)';
const WELL_POS = 'var(--color-done)';
const SICK_NEG = 'var(--color-fd-primary)';
const WELL_NEG = 'var(--color-fd-muted-foreground)';

export function BayesGrid() {
  const id = useId();
  const [pIndex, setPIndex] = useState(3); // 1%
  const [sensitivity, setSensitivity] = useState(0.9);
  const [specificity, setSpecificity] = useState(0.95);
  const prevalence = PREVALENCES[pIndex];
  const r = bayesTest({ prevalence, sensitivity, specificity });

  // Whole people for the picture: round the four groups so they add up to 1,000.
  const sick = Math.round(prevalence * PEOPLE);
  const sickPos = Math.round(sick * sensitivity);
  const wellPos = Math.round((PEOPLE - sick) * (1 - specificity));
  const groups = [
    { n: sickPos, fill: SICK_POS, hollow: false },
    { n: sick - sickPos, fill: SICK_NEG, hollow: true },
    { n: wellPos, fill: WELL_POS, hollow: false },
    { n: PEOPLE - sick - wellPos, fill: WELL_NEG, hollow: true },
  ];
  const dots = groups.flatMap((g) => Array.from({ length: g.n }, () => g));

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 sm:p-5">
      <p className="m-0 text-sm">
        1,000 people take a test. Change how common the condition is and how good the test is, then read the question
        that matters: if your result is positive, how likely is it that you have the condition?
      </p>

      <div className="mt-3 grid gap-4 sm:grid-cols-[minmax(0,22rem)_1fr]">
        <div>
          <svg viewBox={`0 0 ${COLS * 10} ${(PEOPLE / COLS) * 10}`} role="img" aria-label={`${sickPos + wellPos} of 1,000 people test positive; ${sickPos} of them have the condition`} className="w-full">
            {dots.map((g, i) => (
              <circle
                key={i}
                cx={(i % COLS) * 10 + 5}
                cy={Math.floor(i / COLS) * 10 + 5}
                r={3.6}
                fill={g.hollow ? 'none' : g.fill}
                stroke={g.fill}
                strokeWidth={g.hollow ? 1 : 0}
                strokeOpacity={g.fill === WELL_NEG ? 0.45 : 1}
              />
            ))}
          </svg>
          <ul className="m-0 mt-2 grid list-none grid-cols-2 gap-x-3 gap-y-1 p-0 text-xs">
            <li><span className="mr-1 inline-block size-2.5 rounded-full bg-fd-primary align-middle" />has it, tests positive</li>
            <li><span className="mr-1 inline-block size-2.5 rounded-full bg-done align-middle" />does not, tests positive</li>
            <li><span className="mr-1 inline-block size-2.5 rounded-full border border-fd-primary align-middle" />has it, tests negative</li>
            <li><span className="mr-1 inline-block size-2.5 rounded-full border border-fd-muted-foreground align-middle" />does not, tests negative</li>
          </ul>
        </div>

        <div className="min-w-0">
          <label htmlFor={`${id}-p`} className="block text-sm font-medium">
            How common the condition is: <span className="font-mono tabular-nums">{pct(prevalence)}</span>
          </label>
          <input id={`${id}-p`} type="range" min={0} max={PREVALENCES.length - 1} step={1} value={pIndex} onChange={(e) => setPIndex(Number(e.currentTarget.value))} className="mt-1 w-full accent-fd-primary" />

          <label htmlFor={`${id}-se`} className="mt-3 block text-sm font-medium">
            Sensitivity, P(positive | has it): <span className="font-mono tabular-nums">{pct(sensitivity)}</span>
          </label>
          <input id={`${id}-se`} type="range" min={0.5} max={1} step={0.01} value={sensitivity} onChange={(e) => setSensitivity(Number(e.currentTarget.value))} className="mt-1 w-full accent-fd-primary" />

          <label htmlFor={`${id}-sp`} className="mt-3 block text-sm font-medium">
            Specificity, P(negative | does not): <span className="font-mono tabular-nums">{pct(specificity)}</span>
          </label>
          <input id={`${id}-sp`} type="range" min={0.9} max={0.999} step={0.001} value={specificity} onChange={(e) => setSpecificity(Number(e.currentTarget.value))} className="mt-1 w-full accent-fd-primary" />

          <dl className="m-0 mt-4 grid gap-2 font-mono text-sm tabular-nums">
            <div>
              <dt className="font-sans text-xs text-fd-muted-foreground">P(has it | positive) = true positives ÷ all positives</dt>
              <dd className="m-0 text-base">
                <strong data-testid="ppv">{pct(r.ppv)}</strong>
                <span className="text-sm text-fd-muted-foreground"> ({pct(r.truePos, 2)} ÷ ({pct(r.truePos, 2)} + {pct(r.falsePos, 2)}))</span>
              </dd>
            </div>
            <div>
              <dt className="font-sans text-xs text-fd-muted-foreground">P(does not have it | negative)</dt>
              <dd className="m-0" data-testid="npv">{pct(r.npv, 2)}</dd>
            </div>
          </dl>

          <figcaption role="status" aria-live="polite" className="mt-3 text-sm">
            {r.ppv < 0.5
              ? `Most positives are false alarms: the ${pct(1 - specificity)} of healthy people who test positive outnumber the people who really have it. The rarer the condition, the worse this gets.`
              : `Now a positive result is more likely right than wrong. Raising the base rate or the specificity is what got it here.`}
          </figcaption>
        </div>
      </div>
    </figure>
  );
}
