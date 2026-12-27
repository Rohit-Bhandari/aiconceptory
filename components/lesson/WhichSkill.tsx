'use client';

import { useState } from 'react';
import { REQUESTS, SKILLS, entry, opened, score, wanted, type Style } from '@/lib/whichskill';

const button = 'rounded border border-fd-border px-2 py-0.5 text-xs hover:bg-fd-accent aria-pressed:bg-fd-primary aria-pressed:text-fd-primary-foreground';
const STYLES: [Style, string][] = [
  ['short', 'Short name only'],
  ['vague', 'Vague description'],
  ['telling', 'Telling name only'],
  ['what', 'Says what'],
  ['when', 'Says what and when'],
];

export function WhichSkill() {
  const [style, setStyle] = useState<Style>('vague');
  const [group, setGroup] = useState(0);
  const rows = REQUESTS.map((text, i) => ({ text, i })).filter(({ i }) => wanted(i) === group);
  const label = (k: number) => (k < 0 ? 'none' : entry(style, k).split(':')[0]);

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0 font-medium">Which skill does the model open?</p>
      <div className="mt-2 flex flex-wrap gap-1" role="group" aria-label="How the skills are described">
        {STYLES.map(([key, text]) => (
          <button key={key} type="button" className={button} aria-pressed={style === key} onClick={() => setStyle(key)}>
            {text}
          </button>
        ))}
      </div>
      <label className="mt-3 block text-xs">
        Requests about{' '}
        <select value={group} onChange={(e) => setGroup(Number(e.target.value))} className="rounded border border-fd-border bg-fd-background px-1 py-0.5">
          {SKILLS.map((s, k) => (
            <option key={s.name} value={k}>
              {s.name}
            </option>
          ))}
          <option value={-1}>nothing that needs a skill</option>
        </select>
      </label>
      {group >= 0 && (
        <p data-testid="entry" className="m-0 mt-3 rounded bg-fd-muted p-2 font-mono text-xs [overflow-wrap:anywhere]">
          {entry(style, group)}
        </p>
      )}
      <ul aria-label="Requests" className="m-0 mt-3 list-none space-y-2 p-0">
        {rows.map(({ text, i }) => {
          const got = opened(style, i);
          const good = got === group;
          return (
            <li key={i} className="m-0">
              {text}
              <br />
              <strong style={{ color: good ? '#15803d' : '#dc2626' }}>
                {good ? '✓' : '✗'} {got < 0 ? 'opens no skill' : `opens ${label(got)}`}
              </strong>
            </li>
          );
        })}
      </ul>
      <p data-testid="score" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2">
        All six skills together: {score(style)} of 24 requests open the right one.
      </p>
      <figcaption className="mt-2 text-xs text-fd-muted-foreground">Measured with Qwen2.5-3B, one order of the list. Large models do better.</figcaption>
    </figure>
  );
}
