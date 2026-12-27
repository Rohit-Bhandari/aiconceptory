'use client';

import { useState } from 'react';
import { decide, type Action, type Mode, type Result, type Rules } from '@/lib/whodecides';

const button = 'rounded border border-fd-border px-2 py-0.5 text-xs hover:bg-fd-accent aria-pressed:bg-fd-primary aria-pressed:text-fd-primary-foreground';
const MODES: [Mode, string][] = [
  ['manual', 'Manual'],
  ['acceptEdits', 'Accept edits'],
  ['auto', 'Auto'],
  ['dontAsk', "Don't ask"],
  ['bypass', 'Bypass'],
];
const ACTIONS: [Action, string][] = [
  ['read', 'Read prices.csv'],
  ['edit', 'Change prices.csv'],
  ['test', 'Run npm test'],
  ['push', 'Run git push'],
];
const BOXES: [keyof Rules, string][] = [
  ['allowTest', 'Allow rule: npm test'],
  ['denyPush', 'Deny rule: git push'],
  ['hookPrices', 'Hook: nobody changes prices.csv'],
];
const LOOK: Record<Result, [string, string]> = {
  runs: ['It runs', '#15803d'],
  ask: ['You are asked', '#b45309'],
  model: ['A second model decides', '#1d4ed8'],
  refused: ['Refused', '#dc2626'],
};

export function WhoDecides() {
  const [mode, setMode] = useState<Mode>('auto');
  const [rules, setRules] = useState<Rules>({ allowTest: false, denyPush: false, hookPrices: false });
  const rows = ACTIONS.map(([action, text]) => ({ text, ...decide(mode, action, rules) }));
  const asked = rows.filter((r) => r.result === 'ask').length;

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0 font-medium">Who decides?</p>
      <div className="mt-2 flex flex-wrap gap-1" role="group" aria-label="Mode">
        {MODES.map(([key, text]) => (
          <button key={key} type="button" className={button} aria-pressed={mode === key} onClick={() => setMode(key)}>
            {text}
          </button>
        ))}
      </div>
      <div className="mt-3">
        {BOXES.map(([key, text]) => (
          <label key={key} className="flex items-center gap-2 text-xs">
            <input type="checkbox" checked={rules[key]} onChange={(e) => setRules({ ...rules, [key]: e.target.checked })} />
            {text}
          </label>
        ))}
      </div>
      <table className="mt-3 w-full border-collapse text-left text-xs">
        <tbody>
          {rows.map((r) => (
            <tr key={r.text} className="border-t border-fd-border">
              <td className="py-1 pr-2">{r.text}</td>
              <td className="py-1">
                <strong className="rounded bg-white px-1" style={{ color: LOOK[r.result][1] }}>
                  {LOOK[r.result][0]}
                </strong>{' '}
                <span className="text-fd-muted-foreground">({r.why})</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p data-testid="score" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        {asked === 0 ? 'Nobody interrupts you.' : `You are interrupted for ${asked} of 4 actions.`}
      </p>
      <figcaption className="mt-2 text-xs text-fd-muted-foreground">Claude Code, December 2026, simplified. The files lie inside the project.</figcaption>
    </figure>
  );
}
