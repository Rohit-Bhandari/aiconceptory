'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AREA_NAME, MINUTES, MOCKS, WEIGHT, type Area, type Marks, heard, phase, score } from '@/lib/mockroom';

const KEY = 'aiconceptory-mocks';
const ANSWERS = [[0, 'Not said'], [1, 'When asked'], [2, 'On my own']] as const;
const clock = (min: number) => { const s = Math.floor(min * 60 + 1e-6); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const button = 'rounded border border-fd-border px-3 py-1.5 hover:bg-fd-muted disabled:opacity-40';

export function MockRoom() {
  const [id, setId] = useState<string | null>(null);
  const [stage, setStage] = useState<'brief' | 'running' | 'judge'>('brief');
  const [facts, setFacts] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [minute, setMinute] = useState(0);
  const [paused, setPaused] = useState(false);
  const [marks, setMarks] = useState<Marks>({});
  const [past, setPast] = useState<Record<string, number>>({});
  useEffect(() => { try { setPast(JSON.parse(localStorage.getItem(KEY) ?? '{}')); } catch { /* private window: works without memory */ } }, []);
  useEffect(() => {
    if (stage !== 'running' || paused) return;
    let last = Date.now();
    const t = setInterval(() => { const now = Date.now(), d = ((now - last) / 60000) * speed; last = now; setMinute((m) => Math.min(MINUTES, m + d)); }, 500);
    return () => clearInterval(t);
  }, [stage, paused, speed]);
  useEffect(() => { if (stage === 'running' && minute >= MINUTES) setStage('judge'); }, [stage, minute]);

  const m = MOCKS.find((x) => x.id === id);
  const open = (x: string | null) => { setId(x); setStage('brief'); setFacts(false); setMinute(0); setPaused(false); setMarks({}); };
  if (!m) return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <p className="m-0"><strong>Choose a task.</strong> Have paper and a pen ready, and talk out loud. Nobody can hear you.</p>
      <div className="mt-3 grid gap-1.5 sm:grid-cols-2">
        {MOCKS.map((x, i) => <button key={x.id} type="button" onClick={() => open(x.id)} className="flex justify-between gap-2 rounded border border-fd-border px-2.5 py-1.5 text-left hover:bg-fd-muted"><span>{i + 1}. {x.name}</span><span className="shrink-0 text-xs text-fd-muted-foreground tabular-nums">{past[x.id] !== undefined ? `${past[x.id]} of 100` : x.kind}</span></button>)}
      </div>
      <p className="m-0 mt-3 text-xs text-fd-muted-foreground">ML: a classic model. LLM: a language model. Your last result is only stored in this browser.</p>
    </figure>
  );
  const r = score(m, marks), done = Object.keys(marks).length === m.checks.length, said = heard(m, minute);
  const mark = (i: number, v: 0 | 1 | 2) => {
    const next = { ...marks, [i]: v }; setMarks(next);
    if (Object.keys(next).length === m.checks.length) { const p = { ...past, [m.id]: score(m, next).total }; setPast(p); try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* fine without */ } }
  };
  return (
    <figure className="not-prose my-6 rounded-lg border border-fd-border bg-fd-card p-4 text-sm sm:p-5">
      <button type="button" onClick={() => open(null)} className="text-xs text-fd-muted-foreground underline">All ten tasks</button>
      <p data-testid="mr-prompt" className="m-0 mt-2 leading-relaxed"><strong>{m.name}.</strong> {m.prompt}</p>
      {stage !== 'judge' && (facts ? <ul data-testid="mr-facts" className="m-0 mt-2 list-disc space-y-0.5 pl-5">{m.facts.map((f) => <li key={f}>{f}</li>)}</ul>
        : <button type="button" onClick={() => setFacts(true)} className={`${button} mt-3`}>Ask about the numbers</button>)}
      {stage === 'brief' && (
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={() => { setSpeed(1); setStage('running'); }} className="rounded border border-fd-primary px-3 py-1.5 font-medium hover:bg-fd-muted">Start: {MINUTES} minutes</button>
          <button type="button" onClick={() => { setSpeed(4); setStage('running'); }} className={button}>Short version: 10 minutes</button>
        </div>
      )}
      {stage === 'running' && (
        <div className="mt-4">
          <div className="flex items-baseline justify-between gap-2"><strong data-testid="mr-clock" className="text-lg tabular-nums">{clock(minute / speed)}</strong><span className="text-xs text-fd-muted-foreground">of {MINUTES / speed} minutes</span></div>
          <div className="mt-1 h-2 overflow-hidden rounded bg-fd-muted"><div className="h-full bg-fd-primary" style={{ width: `${(100 * minute) / MINUTES}%` }} /></div>
          <p data-testid="mr-phase" className="m-0 mt-2">You should now be here: <strong>{phase(minute)}</strong></p>
          <div aria-live="polite" className="mt-3 space-y-2">{said.map((x) => <p key={x.minute} data-testid="mr-ask" className="m-0 rounded border border-fd-primary p-2.5"><strong>Interruption:</strong> {x.ask}</p>)}</div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => setPaused(!paused)} className={button}>{paused ? 'Go on' : 'Pause'}</button>
            <button type="button" disabled={said.length === m.interruptions.length} onClick={() => setMinute(m.interruptions[said.length].minute)} className={button}>Skip to the next question</button>
            <button type="button" onClick={() => setStage('judge')} className={button}>I’m finished</button>
          </div>
        </div>
      )}
      {stage === 'judge' && (
        <div className="mt-4">
          <p className="m-0 rounded border border-fd-border p-3 leading-relaxed"><strong>What was hard about it:</strong> {m.hard}</p>
          <p className="m-0 mt-4"><strong>What did you say?</strong> Be strict. “I thought of it” counts as “not said”.</p>
          <ol className="m-0 mt-2 list-none space-y-2.5 p-0">
            {m.checks.map((c, i) => (
              <li key={c.text}>
                <fieldset>
                  <legend className="leading-snug">{c.text} <span className="text-xs text-fd-muted-foreground">{AREA_NAME[c.area]}</span></legend>
                  <div className="mt-1 flex flex-wrap gap-1.5">{ANSWERS.map(([v, label]) => <button key={v} type="button" aria-pressed={marks[i] === v} onClick={() => mark(i, v)} className={`rounded border px-2 py-0.5 text-xs ${marks[i] === v ? 'border-fd-primary font-medium' : 'border-fd-border hover:bg-fd-muted'}`}>{label}</button>)}</div>
                </fieldset>
              </li>
            ))}
          </ol>
          {done && (
            <div data-testid="mr-result" aria-live="polite" className="mt-4 rounded border border-fd-border p-3">
              <p className="m-0"><strong>{r.total} of 100.</strong> {r.lost ? <>You lost the most points in <strong>{AREA_NAME[r.gap]}</strong>: {r.lost}. Practise that next, and only that.</> : 'Nothing is missing. Were you strict?'}</p>
              <div className="mt-2 space-y-1">{(Object.keys(WEIGHT) as Area[]).map((a) => <div key={a} className="flex items-center gap-2 text-xs"><span className="w-28 shrink-0">{AREA_NAME[a]}</span><div className="h-2 flex-1 overflow-hidden rounded bg-fd-muted"><div className="h-full bg-fd-primary" style={{ width: `${100 * r.by[a]}%` }} /></div><span className="w-14 text-right tabular-nums">{Math.round(WEIGHT[a] * r.by[a])} of {WEIGHT[a]}</span></div>)}</div>
              <p className="m-0 mt-3">To read up on: {m.review.map(([name, href], i) => <span key={href}>{i > 0 && ', '}<Link href={href} className="underline">{name}</Link></span>)}</p>
            </div>
          )}
          <button type="button" onClick={() => open(m.id)} className={`${button} mt-4`}>The same task again</button>
        </div>
      )}
    </figure>
  );
}
