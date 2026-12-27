'use client';

import { useState } from 'react';
import { whatIsRead, type Files, type Start, type Tool } from '@/lib/whatisread';

const button = 'rounded border border-fd-border px-2 py-0.5 text-xs hover:bg-fd-accent aria-pressed:bg-fd-primary aria-pressed:text-fd-primary-foreground';
const BOXES: [keyof Files, string][] = [
  ['agents', 'AGENTS.md'],
  ['claude', 'CLAUDE.md'],
  ['imports', '… with the line @AGENTS.md'],
  ['local', 'CLAUDE.local.md (only mine)'],
  ['payAgents', 'payments/AGENTS.md'],
  ['payClaude', 'payments/CLAUDE.md'],
];

function List({ label, files, empty }: { label: string; files: string[]; empty: string }) {
  return (
    <div className="mt-3">
      <p className="m-0 text-xs text-fd-muted-foreground">{label}</p>
      {files.length === 0 ? (
        <p className="m-0">{empty}</p>
      ) : (
        <ol aria-label={label} className="m-0 list-decimal pl-5">
          {files.map((f) => (
            <li key={f} className="m-0 font-mono text-xs">
              {f}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

export function WhatIsRead() {
  const [tool, setTool] = useState<Tool>('codex');
  const [start, setStart] = useState<Start>('top');
  const [files, setFiles] = useState<Files>({ agents: true, claude: false, imports: false, local: false, payAgents: true, payClaude: false });
  const r = whatIsRead(tool, start, files);
  const all = [...r.start, ...r.later];
  const missing = [files.agents && 'AGENTS.md', files.claude && 'CLAUDE.md', files.local && 'CLAUDE.local.md', files.payAgents && 'payments/AGENTS.md', files.payClaude && 'payments/CLAUDE.md'].filter((f): f is string => !!f && !all.includes(f));

  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0 font-medium">Which files are read?</p>
      <div className="mt-2 flex flex-wrap gap-1" role="group" aria-label="Tool">
        <button type="button" className={button} aria-pressed={tool === 'codex'} onClick={() => setTool('codex')}>
          Codex
        </button>
        <button type="button" className={button} aria-pressed={tool === 'claude'} onClick={() => setTool('claude')}>
          Claude Code
        </button>
      </div>
      <div className="mt-2 flex flex-wrap gap-1" role="group" aria-label="Where you start">
        <button type="button" className={button} aria-pressed={start === 'top'} onClick={() => setStart('top')}>
          Start at the top
        </button>
        <button type="button" className={button} aria-pressed={start === 'payments'} onClick={() => setStart('payments')}>
          Start in payments/
        </button>
      </div>
      <fieldset className="m-0 mt-3 border-0 p-0">
        <legend className="text-xs text-fd-muted-foreground">These files exist:</legend>
        {BOXES.map(([key, text]) => {
          const off = key === 'imports' && !files.claude;
          return (
            <label key={key} className={`flex items-center gap-2 text-xs ${key === 'imports' ? 'pl-5' : ''} ${off ? 'opacity-40' : ''}`}>
              <input type="checkbox" checked={files[key]} disabled={off} onChange={(e) => setFiles({ ...files, [key]: e.target.checked })} />
              {text}
            </label>
          );
        })}
      </fieldset>
      <List label="Read at the start, in this order" files={r.start} empty="Nothing." />
      {start === 'top' && <List label="Added when it opens a file in payments/" files={r.later} empty="Nothing." />}
      <p data-testid="missing" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2" style={{ color: missing.length ? '#dc2626' : '#15803d' }}>
        {missing.length ? `Never loaded: ${missing.join(', ')}` : 'Every file is loaded.'}
      </p>
      <figcaption className="mt-2 text-xs text-fd-muted-foreground">Default settings, December 2026. An agent can still open a file by itself.</figcaption>
    </figure>
  );
}
