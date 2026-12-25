'use client';

import { useState } from 'react';
import scenes from '@/lib/data/tool-replay.json';

const WHO: Record<string, { name: string; colour: string }> = {
  user: { name: 'User', colour: '#6b7280' },
  model: { name: 'Model', colour: '#2563eb' },
  code: { name: 'Our program checks', colour: '#ea580c' },
  tool: { name: 'Our program runs the tool', colour: '#15803d' },
};

export function ToolReplay() {
  const [scene, setScene] = useState(0);
  const [shown, setShown] = useState(1);
  const { steps } = scenes[scene];
  const last = steps[shown - 1];
  const button = 'rounded border border-fd-border px-2 py-0.5 text-left hover:bg-fd-accent disabled:opacity-40 aria-pressed:border-fd-foreground aria-pressed:font-semibold';

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <div className="flex flex-wrap gap-1" role="group" aria-label="Conversation">
        {scenes.map((s, i) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={i === scene}
            onClick={() => {
              setScene(i);
              setShown(1);
            }}
            className={button}
          >
            {i + 1}. {s.name}
          </button>
        ))}
      </div>
      <ol className="m-0 mt-4 list-none space-y-2 p-0">
        {steps.slice(0, shown).map((s, i) => (
          <li key={i} className="border-l-4 pl-3" style={{ borderColor: WHO[s.who].colour }}>
            <p className="m-0 text-xs font-medium text-fd-muted-foreground">{WHO[s.who].name}</p>
            <p className={`m-0 mt-0.5 break-words whitespace-pre-wrap ${/^[{[]/.test(s.text) ? 'font-mono text-xs leading-5' : ''}`}>{s.text}</p>
          </li>
        ))}
      </ol>
      <div role="status" data-testid="tool-replay" className="mt-4 rounded bg-fd-muted p-3">
        <p className="m-0 text-xs text-fd-muted-foreground tabular-nums">
          Step {shown} of {steps.length}
        </p>
        <p className="m-0 mt-1">{last.note}</p>
      </div>
      <div className="mt-3 flex gap-1">
        <button type="button" onClick={() => setShown(shown - 1)} disabled={shown === 1} className={button}>
          back
        </button>
        <button type="button" onClick={() => setShown(shown + 1)} disabled={shown === steps.length} className={button}>
          next step
        </button>
      </div>
      <p className="m-0 mt-3 text-xs text-fd-muted-foreground">The model&apos;s texts are recorded answers of Qwen2.5-1.5B-Instruct, a small model. The shop, its data and the trains are invented. The orange checks in conversations 1 and 5 were added by hand to show the step.</p>
    </figure>
  );
}
