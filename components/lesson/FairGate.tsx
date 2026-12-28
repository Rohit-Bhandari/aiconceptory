'use client';

import { useState } from 'react';
import { BROKEN, HARMLESS, passes, SIZES, type Rule } from '@/lib/fairgate';

const RULES: { id: Rule; label: string }[] = [
  { id: 'same', label: 'Every text must be the same as last time, word for word' },
  { id: 'all', label: 'Every text must be good' },
  { id: 'most', label: 'At least 90% of the texts must be good' },
];
const percent = (x: number) => (x < 0.001 ? 'never' : x > 0.999 ? 'always' : `${(100 * x).toFixed(x < 0.1 ? 1 : 0)}%`);

export function FairGate() {
  const [rule, setRule] = useState<Rule>('same');
  const [size, setSize] = useState<number>(20);
  const stopped = 1 - passes(rule, size, HARMLESS);
  const through = passes(rule, size, BROKEN);
  const verdict =
    stopped > 0.9
      ? 'Useless. It stops nearly everything, including what is fine. After a week, somebody switches it off.'
      : stopped > 0.3
        ? 'A coin toss. People start it again until it is green.'
        : through > 0.1
          ? 'Fair, but not strict enough: the broken version still slips through too often. Take more photos.'
          : 'A usable exam. Harmless changes go through, and the broken version is caught.';

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <fieldset className="m-0 border-0 p-0">
          <legend className="font-medium">When is the exam passed?</legend>
          <div className="mt-2 space-y-1 text-xs">
            {RULES.map((r) => (
              <label key={r.id} className="flex items-start gap-2">
                <input type="radio" name="rule" className="mt-0.5" checked={rule === r.id} onChange={() => setRule(r.id)} />
                {r.label}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="m-0 border-0 p-0">
          <legend className="font-medium">How many photos are in the exam?</legend>
          <div className="mt-2 flex flex-wrap gap-4 text-xs">
            {SIZES.map((n) => (
              <label key={n} className="flex items-center gap-2">
                <input type="radio" name="photos" checked={size === n} onChange={() => setSize(n)} />
                {n}
              </label>
            ))}
          </div>
        </fieldset>
      </div>
      <table className="mt-4 w-full text-xs">
        <tbody>
          <tr className="border-t border-fd-border">
            <td className="py-1.5 pr-2">Harmless change (still 96% good) is stopped</td>
            <td className={`py-1.5 text-right tabular-nums ${stopped > 0.1 ? 'text-red-700 dark:text-red-400' : 'text-green-700 dark:text-green-400'}`}>{percent(stopped)}</td>
          </tr>
          <tr className="border-t border-fd-border">
            <td className="py-1.5 pr-2">Broken change (only 84% good) gets through</td>
            <td className={`py-1.5 text-right tabular-nums ${through > 0.1 ? 'text-red-700 dark:text-red-400' : 'text-green-700 dark:text-green-400'}`}>{percent(through)}</td>
          </tr>
        </tbody>
      </table>
      <p data-testid="verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        {verdict}
      </p>
      <p className="m-0 mt-2 text-xs text-fd-muted-foreground">
        Calculated, with each photo independent of the others. “The same, word for word”: 32% of long answers came out identical in a measurement at temperature 0 (arXiv 2612.01085).
      </p>
    </figure>
  );
}
