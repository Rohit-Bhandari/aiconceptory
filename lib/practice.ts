/** The interview questions of all lessons on one page: filtering, choosing a round, and remembering how it went. */
import { useSyncExternalStore } from 'react';

export type PracticeLesson = { id: string; url: string; name: string; module: number };
export type PracticeQuestion = { key: string; lesson: number; id: string; tier: 0 | 1 | 2; text: string; asked: [company: string, year: number][] };
export type PracticeIndex = { modules: { number: number; title: string }[]; lessons: PracticeLesson[]; questions: PracticeQuestion[] };
export type Mark = { result: 'knew' | 'again'; at: string };
export type Marks = Record<string, Mark>;
export const TIERS = ['Must know', 'Often asked', 'Senior level'] as const;
export type Filter = { module: string; company: string; tier: string; state: string; asked: boolean; words: string };
export const NO_FILTER: Filter = { module: '', company: '', tier: '', state: '', asked: false, words: '' };
export const ROUND = 10;

export function filterQuestions(index: PracticeIndex, f: Filter, marks: Marks): PracticeQuestion[] {
  const words = f.words.toLowerCase().split(/\s+/).filter(Boolean);
  return index.questions.filter((q) => {
    if (f.module && String(index.lessons[q.lesson].module) !== f.module) return false;
    if (f.tier && String(q.tier) !== f.tier) return false;
    if (f.asked && !q.asked.length) return false;
    if (f.company && !q.asked.some(([c]) => c === f.company)) return false;
    if (f.state && (marks[q.key]?.result ?? 'new') !== f.state) return false;
    if (words.length) { const t = `${q.text} ${index.lessons[q.lesson].name}`.toLowerCase(); if (!words.every((w) => t.includes(w))) return false; }
    return true;
  });
}
/** First what went wrong and what is new, in random order; what was known comes last, the oldest first. */
export function pickRound(list: PracticeQuestion[], marks: Marks, random: () => number = Math.random, size = ROUND): PracticeQuestion[] {
  const known = list.filter((q) => marks[q.key]?.result === 'knew').sort((a, b) => marks[a.key].at.localeCompare(marks[b.key].at));
  const open = list.filter((q) => marks[q.key]?.result !== 'knew');
  for (let i = open.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [open[i], open[j]] = [open[j], open[i]]; }
  return [...open, ...known].slice(0, size);
}
/** Companies with the number of questions, most frequent first. */
export function companies(index: PracticeIndex): [string, number][] {
  const n = new Map<string, number>();
  for (const q of index.questions) for (const c of new Set(q.asked.map(([c]) => c))) n.set(c, (n.get(c) ?? 0) + 1);
  return [...n].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

export const PRACTICE_KEY = 'aiconceptory:practice:v1';
const EMPTY: Marks = Object.freeze({}) as Marks;
export function parseMarks(raw: string | null): Marks {
  if (!raw) return EMPTY;
  try {
    const d: unknown = JSON.parse(raw);
    if (typeof d !== 'object' || d === null || Array.isArray(d)) return EMPTY;
    return Object.fromEntries(Object.entries(d).filter(([, v]) => typeof v === 'object' && v !== null && (v.result === 'knew' || v.result === 'again') && typeof v.at === 'string' && !Number.isNaN(Date.parse(v.at))).map(([k, v]) => [k, { result: v.result, at: v.at }]));
  } catch { return EMPTY; }
}
let seenRaw: string | null | undefined, seen: Marks = EMPTY;
export function readMarks(): Marks {
  let raw: string | null = null;
  try { raw = window.localStorage.getItem(PRACTICE_KEY); } catch { return EMPTY; }
  if (raw !== seenRaw) { seenRaw = raw; seen = parseMarks(raw); }
  return seen;
}
const listeners = new Set<() => void>();
export function writeMarks(m: Marks) {
  try { window.localStorage.setItem(PRACTICE_KEY, JSON.stringify(m)); } catch { /* private window: works without memory */ }
  listeners.forEach((l) => l());
}
export const setMark = (key: string, result: Mark['result']) => writeMarks({ ...readMarks(), [key]: { result, at: new Date().toISOString() } });
function subscribe(cb: () => void) {
  const onStorage = (e: StorageEvent) => { if (e.key === null || e.key === PRACTICE_KEY) cb(); };
  listeners.add(cb); window.addEventListener('storage', onStorage);
  return () => { listeners.delete(cb); window.removeEventListener('storage', onStorage); };
}
export const useMarks = () => useSyncExternalStore(subscribe, readMarks, () => EMPTY);
