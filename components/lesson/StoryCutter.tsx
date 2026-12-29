'use client';

import { useState } from 'react';
import { LIMIT, LINES, NOTES, type Edit, review, said, seconds } from '@/lib/storycutter';

const COLOURS = [['context', 'Situation', 'bg-slate-400'], ['action', 'What was done', 'bg-emerald-500'], ['result', 'Result', 'bg-sky-500'], ['learned', 'Learned', 'bg-violet-500'], ['filler', 'Filler', 'bg-rose-400']] as const;
export function StoryCutter() {
  const [edit, setEdit] = useState<Edit>({});
  const r = review(edit), sec = Math.round(r.total), good = r.noted === NOTES.length && r.total <= LIMIT;
  const set = (id: string, v: Edit[string]) => setEdit({ ...edit, [id]: v });
  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0"><strong>“Tell me about something that went wrong in production.”</strong> This is Anouk’s first answer. Cut it to {LIMIT} seconds, so that all five notes below can be written down.</p>
      <div className="mt-3 flex h-3 overflow-hidden rounded bg-fd-muted" aria-hidden>{COLOURS.map(([k, , c]) => <div key={k} className={c} style={{ width: `${100 * r[k]}%` }} />)}</div>
      <p className="m-0 mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-fd-muted-foreground">{COLOURS.map(([k, name, c]) => <span key={k} className="whitespace-nowrap"><span className={`mr-1 inline-block size-2 rounded-full ${c}`} />{name} {Math.round(100 * r[k])}%</span>)}</p>
      <p data-testid="sc-time" aria-live="polite" className="m-0 mt-2 font-medium tabular-nums">{sec} seconds</p>
      <ol className="m-0 mt-3 list-none space-y-1.5 p-0">
        {LINES.map((l) => {
          const cut = edit[l.id] === 'cut', mine = edit[l.id] === 'mine';
          return (
            <li key={l.id} className={`flex items-start justify-between gap-3 rounded border border-fd-border px-2.5 py-1.5 ${cut ? 'opacity-50' : ''}`}>
              <span className={cut ? 'line-through' : ''}>{cut ? l.text : said(l, edit)} <span className="text-xs text-fd-muted-foreground tabular-nums">{Math.round(seconds(cut ? l.text : said(l, edit)))} s</span></span>
              <span className="flex shrink-0 flex-col gap-1">
                <button type="button" aria-label={`${cut ? 'Keep' : 'Cut'}: ${l.text}`} onClick={() => set(l.id, cut ? 'keep' : 'cut')} className="rounded border border-fd-border px-2 py-0.5 text-xs hover:bg-fd-muted">{cut ? 'Keep' : 'Cut'}</button>
                {l.mine && !cut && !mine && <button type="button" aria-label={`Say what I did: ${l.text}`} onClick={() => set(l.id, 'mine')} className="rounded border border-fd-primary px-2 py-0.5 text-xs hover:bg-fd-muted">Say what</button>}
              </span>
            </li>
          );
        })}
      </ol>
      <p className="m-0 mt-4 font-medium">What the interviewer can write down</p>
      <ul className="m-0 mt-1 list-none space-y-0.5 p-0">{NOTES.map((n, i) => <li key={n} className={r.notes[i] ? 'text-emerald-600 dark:text-emerald-500' : 'text-fd-muted-foreground'}>{r.notes[i] ? '✓' : '–'} {n}</li>)}</ul>
      <p data-testid="sc-verdict" aria-live="polite" className="m-0 mt-3 rounded border border-fd-border p-2.5">
        {good ? <><strong>That’s an answer.</strong> {edit.blame !== 'cut' ? 'One sentence still blames somebody else. What does it add?' : edit.happy !== 'cut' ? 'Only the happy ending sounds like a fairy tale.' : 'And the interviewer still has time for the real questions.'}</>
          : r.noted < NOTES.length ? <><strong>{r.noted} of 5 notes.</strong> {r.noted < 3 ? 'There’s a lot about the company, and hardly anything about Anouk.' : 'Something is still missing.'}</>
          : <><strong>All five notes, but too long.</strong> Which sentence would nobody miss?</>}
      </p>
      <button type="button" onClick={() => setEdit({})} className="mt-3 rounded border border-fd-border px-3 py-1.5 hover:bg-fd-muted">Back to the first version</button>
      <p className="m-0 mt-3 text-xs text-fd-muted-foreground">Counted at 150 words a minute. The story is invented.</p>
    </figure>
  );
}
