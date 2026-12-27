'use client';

import { useState } from 'react';
import { seen, type Case, type Style } from '@/lib/whatthemodelreads';

const STYLES: [Style, string, string][] = [
  ['tool_error', 'raise ToolError', 'if game_id not in games:\n    raise ToolError("There is no game … Use find_games …")'],
  ['crash', 'Do nothing', 'return games[game_id]      # KeyError'],
  ['returned', 'Return a text', 'if game_id not in games:\n    return "Error: no such game"'],
  ['protocol', 'raise MCPError', 'if game_id not in games:\n    raise MCPError(code=-32602, message="No such game")'],
];
const CASES: [Case, string][] = [
  ['unknown', 'game "g99" does not exist'],
  ['days', '90 days, but 28 are allowed'],
  ['fine', 'everything is right'],
];
const THEN: Record<Style, string> = {
  tool_error: 'The model knows what was wrong and what to do. It calls find_games.',
  crash: 'The model knows that it failed, but not why. It often tries the same again.',
  returned: 'For the machine, this was a success. The model may say: “Done!”',
  protocol: 'The host gets the error, and the model perhaps nothing. Right for “you are not logged in”, wrong for a typing mistake.',
};
const button = 'rounded border border-fd-border px-2 py-0.5 text-xs hover:bg-fd-accent aria-pressed:bg-fd-primary aria-pressed:text-fd-primary-foreground';

export function WhatTheModelReads() {
  const [style, setStyle] = useState<Style>('returned');
  const [what, setWhat] = useState<Case>('unknown');
  const s = seen(style, what);
  const then =
    what === 'fine' ? 'Everything is fine.' : what === 'days' ? 'The types have caught it. Your function was not even called. The model can correct the number.' : THEN[style];
  const row = 'grid grid-cols-[6.5rem_1fr] gap-x-2';

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0 font-medium">What does the model read?</p>
      <div className="mt-2 flex flex-wrap items-center gap-1" role="group" aria-label="The call">
        <span className="w-full text-xs text-fd-muted-foreground">The call</span>
        {CASES.map(([v, name]) => (
          <button key={v} type="button" className={button} aria-pressed={what === v} onClick={() => setWhat(v)}>
            {name}
          </button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1" role="group" aria-label="Your code">
        <span className="w-full text-xs text-fd-muted-foreground">Your code</span>
        {STYLES.map(([v, name]) => (
          <button key={v} type="button" className={button} aria-pressed={style === v} onClick={() => setStyle(v)}>
            {name}
          </button>
        ))}
      </div>
      <pre className="m-0 mt-3 overflow-x-auto rounded bg-fd-muted p-2 text-xs">{STYLES.find(([v]) => v === style)![2]}</pre>
      <dl aria-live="polite" className="m-0 mt-3 space-y-1.5">
        <div className={row}>
          <dt className="text-fd-muted-foreground">Error flag</dt>
          <dd data-testid="flag" className="m-0" style={{ color: s.isError === false && what === 'unknown' ? '#dc2626' : undefined }}>
            {s.isError === null ? 'no result at all' : s.isError ? 'yes' : 'no: “it worked”'}
          </dd>
        </div>
        <div className={row}>
          <dt className="text-fd-muted-foreground">Text</dt>
          <dd data-testid="text" className="m-0 whitespace-pre-wrap break-words font-mono text-xs">
            {s.text}
          </dd>
        </div>
        <div className={row}>
          <dt className="text-fd-muted-foreground">Your log</dt>
          <dd className="m-0">{s.log === 'ERROR' ? 'the whole error, with every line' : s.log === 'INFO' ? 'one short line' : 'nothing'}</dd>
        </div>
      </dl>
      <p className="m-0 mt-3 rounded border border-fd-border p-2">{then}</p>
    </figure>
  );
}
