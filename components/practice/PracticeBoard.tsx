'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { QADetails } from '@/components/lesson/QAReveal';
import { fetchOnce } from '@/lib/fetch-once';
import { NO_FILTER, ROUND, TIERS, companies, filterQuestions, pickRound, setMark, useMarks, type Filter, type Mark, type PracticeIndex, type PracticeQuestion } from '@/lib/practice';
import type { QAData } from '@/lib/qa-schema';

const button = 'rounded-md border border-fd-border px-3 py-1.5 text-sm font-medium hover:bg-fd-muted focus-visible:outline-2 focus-visible:outline-fd-ring disabled:opacity-40';
const strong = 'rounded-md bg-fd-primary px-4 py-2 text-sm font-semibold text-fd-primary-foreground hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring disabled:opacity-40';
const field = 'mt-1 block w-full rounded-md border border-fd-border bg-fd-background px-2 py-1.5 text-sm focus-visible:outline-2 focus-visible:outline-fd-ring';
const link = 'underline decoration-fd-muted-foreground/60 underline-offset-4 hover:decoration-fd-foreground';
const PAGE = 25;

function Answer({ index, q }: { index: PracticeIndex; q: PracticeQuestion }) {
  const [data, setData] = useState<QAData | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const lesson = index.lessons[q.lesson];
  useEffect(() => {
    let active = true;
    fetchOnce<QAData>(`/api/questions/${lesson.id}`).then((d) => active && setData(d), () => active && setFailed(true));
    return () => { active = false; };
  }, [lesson.id, attempt]);
  const full = data?.questions.find((x) => x.id === q.id);
  if (full) return <div className="space-y-3 text-sm"><QADetails q={full} /></div>;
  if (failed) return <p role="alert" className="m-0 text-sm">The answer couldn’t be loaded. <button type="button" className={link} onClick={() => { setFailed(false); setAttempt(attempt + 1); }}>Try again</button></p>;
  return <p role="status" className="m-0 text-sm text-fd-muted-foreground">Loading the answer…</p>;
}

function About({ index, q, mark }: { index: PracticeIndex; q: PracticeQuestion; mark?: Mark }) {
  const names = [...new Set(q.asked.map(([c]) => c))], lesson = index.lessons[q.lesson];
  return (
    <p className="m-0 mt-1.5 text-xs text-fd-muted-foreground">
      {TIERS[q.tier]} · <Link href={`${lesson.url}#q-${q.id}`} className={link}>{lesson.name}</Link>
      {names.length ? ` · Asked at ${names.slice(0, 3).join(', ')}${names.length > 3 ? ` and ${names.length - 3} more` : ''}` : ''}
      {mark ? <span className={mark.result === 'knew' ? 'text-done' : 'text-fd-primary'}> · {mark.result === 'knew' ? 'Knew it' : 'Again'}</span> : null}
    </p>
  );
}

function MarkButtons({ onMark }: { onMark: (r: Mark['result']) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" className={button} onClick={() => onMark('knew')}>I knew it</button>
      <button type="button" className={button} onClick={() => onMark('again')}>Again later</button>
    </div>
  );
}

function Round({ index, questions, onEnd, onNew }: { index: PracticeIndex; questions: PracticeQuestion[]; onEnd: () => void; onNew: () => void }) {
  const [pos, setPos] = useState(0);
  const [open, setOpen] = useState(false);
  const [results, setResults] = useState<Mark['result'][]>([]);
  const q = questions[pos];
  if (!q) {
    const again = questions.filter((_, i) => results[i] === 'again');
    return (
      <section aria-label="Result" className="rounded-lg border border-fd-border bg-fd-card p-5">
        <h2 data-testid="round-result" className="m-0 text-xl font-semibold">{questions.length - again.length} of {questions.length} known</h2>
        {again.length ? <><p className="m-0 mt-3">Read these up, and they’ll come back in the next rounds:</p><ul className="m-0 mt-2 list-disc space-y-1.5 pl-5">{again.map((x) => <li key={x.key}><Link href={`${index.lessons[x.lesson].url}#q-${x.id}`} className={link}>{x.text}</Link></li>)}</ul></> : <p className="m-0 mt-3">Were you strict? “I’d have got there” counts as “again”.</p>}
        <div className="mt-5 flex flex-wrap gap-2"><button type="button" className={strong} onClick={onNew}>Next round</button><button type="button" className={button} onClick={onEnd}>Back to the list</button></div>
      </section>
    );
  }
  const mark = (r: Mark['result']) => { setMark(q.key, r); setResults([...results, r]); setPos(pos + 1); setOpen(false); };
  return (
    <section aria-label="Practice round" className="rounded-lg border border-fd-border bg-fd-card p-5">
      <div className="flex items-baseline justify-between gap-3 text-sm text-fd-muted-foreground"><span data-testid="round-pos" className="tabular-nums">Question {pos + 1} of {questions.length}</span><button type="button" className={link} onClick={onEnd}>Stop</button></div>
      <h2 className="m-0 mt-3 text-lg font-semibold leading-snug">{q.text}</h2>
      <About index={index} q={q} />
      {open ? <><div className="mt-5 border-t border-fd-border pt-4"><Answer key={q.key} index={index} q={q} /></div><div className="mt-5 border-t border-fd-border pt-4"><MarkButtons onMark={mark} /></div></>
        : <div className="mt-5"><p className="m-0 mb-3 text-sm">Answer out loud first. Then compare.</p><button type="button" className={strong} onClick={() => setOpen(true)}>Show the answer</button></div>}
    </section>
  );
}

export function PracticeBoard({ load = () => fetchOnce<PracticeIndex>('/api/questions'), random = Math.random }: { load?: () => Promise<PracticeIndex>; random?: () => number }) {
  const [index, setIndex] = useState<PracticeIndex | null>(null);
  const [failed, setFailed] = useState(false);
  const [f, setF] = useState<Filter>(NO_FILTER);
  const [shown, setShown] = useState(PAGE);
  const [open, setOpen] = useState<string | null>(null);
  const [round, setRound] = useState<{ n: number; questions: PracticeQuestion[] } | null>(null);
  const marks = useMarks();
  const get = () => { setFailed(false); load().then(setIndex, () => setFailed(true)); };
  // eslint-disable-next-line react-hooks/exhaustive-deps -- once
  useEffect(get, []);
  const names = useMemo(() => (index ? companies(index) : []), [index]);
  const list = useMemo(() => (index ? filterQuestions(index, f, marks) : []), [index, f, marks]);
  if (failed) return <p role="alert">The questions couldn’t be loaded. <button type="button" className={link} onClick={get}>Try again</button></p>;
  if (!index) return <p role="status" className="min-h-96 text-fd-muted-foreground">Loading the questions…</p>;
  const set = (x: Partial<Filter>) => { setF({ ...f, ...x }); setShown(PAGE); setOpen(null); };
  const start = () => setRound({ n: (round?.n ?? 0) + 1, questions: pickRound(list, marks, random) });
  if (round) return <Round key={round.n} index={index} questions={round.questions} onEnd={() => setRound(null)} onNew={start} />;
  const known = index.questions.filter((q) => marks[q.key]?.result === 'knew').length, again = index.questions.filter((q) => marks[q.key]?.result === 'again').length;
  const pick = (label: string, key: 'module' | 'company' | 'tier' | 'state', all: string, options: [string, string][]) => (
    <label className="text-sm font-medium">{label}
      <select className={field} value={f[key]} onChange={(e) => set({ [key]: e.target.value })}><option value="">{all}</option>{options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
    </label>
  );
  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {pick('Topic', 'module', 'All topics', index.modules.map((m) => [String(m.number), `${m.number}. ${m.title}`]))}
        {pick('Company', 'company', 'All companies', names.map(([c, n]) => [c, `${c} (${n})`]))}
        {pick('Level', 'tier', 'All levels', TIERS.map((t, i) => [String(i), t]))}
        {pick('My status', 'state', 'All', [['new', 'Not practised yet'], ['again', 'Again'], ['knew', 'Knew it']])}
      </div>
      <div className="mt-4 flex flex-wrap items-end gap-x-6 gap-y-3">
        <label className="min-w-56 flex-1 text-sm font-medium">Words in the question<input type="search" className={field} value={f.words} onChange={(e) => set({ words: e.target.value })} /></label>
        <label className="flex items-center gap-2 pb-1.5 text-sm"><input type="checkbox" className="size-4 accent-fd-primary" checked={f.asked} onChange={(e) => set({ asked: e.target.checked })} />Only with an interview report</label>
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 border-y border-fd-border py-4">
        <button type="button" className={strong} disabled={!list.length} onClick={start}>Practise {Math.min(ROUND, list.length)} at random</button>
        <p data-testid="practice-count" aria-live="polite" className="m-0 text-sm text-fd-muted-foreground tabular-nums">{list.length.toLocaleString('en-GB')} of {index.questions.length.toLocaleString('en-GB')} questions · {known} known · {again} again</p>
        {JSON.stringify(f) !== JSON.stringify(NO_FILTER) ? <button type="button" className={`${link} text-sm`} onClick={() => set(NO_FILTER)}>Clear the filters</button> : null}
      </div>
      {list.length ? (
        <ul className="m-0 list-none divide-y divide-fd-border p-0">
          {list.slice(0, shown).map((q) => (
            <li key={q.key} className="py-4">
              <h2 className="m-0 text-base font-medium leading-snug"><button type="button" aria-expanded={open === q.key} onClick={() => setOpen(open === q.key ? null : q.key)} className="rounded-sm text-left hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-fd-ring">{q.text}</button></h2>
              <About index={index} q={q} mark={marks[q.key]} />
              {open === q.key ? <div className="mt-4 space-y-4 rounded-lg border border-fd-border bg-fd-card p-4"><Answer index={index} q={q} /><MarkButtons onMark={(r) => setMark(q.key, r)} /></div> : null}
            </li>
          ))}
        </ul>
      ) : <p className="py-8">No question fits all of these filters. Take one of them away.</p>}
      {list.length > shown ? <button type="button" className={`${button} mt-4`} onClick={() => setShown(shown + PAGE)}>Show {Math.min(PAGE, list.length - shown)} more</button> : null}
    </div>
  );
}
