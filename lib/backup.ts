/** Everything this site remembers in the browser, as one file. Reading a file adds to what is there and never deletes. */
import { parseProgress, readProgress, writeProgress, type ProgressRecord } from './progress';
import { parseMarks, readMarks, writeMarks, type Marks } from './practice';

export const MOCKS_KEY = 'aiconceptory-mocks';
export type Backup = { site: 'aiconceptory'; version: 1; saved: string; progress: Record<string, ProgressRecord>; practice: Marks; mocks: Record<string, number> };
export function parseMocks(raw: string | null): Record<string, number> {
  try {
    const d: unknown = JSON.parse(raw ?? '{}');
    return typeof d === 'object' && d !== null && !Array.isArray(d) ? Object.fromEntries(Object.entries(d).filter(([, v]) => typeof v === 'number' && v >= 0 && v <= 100)) : {};
  } catch { return {}; }
}
const mocks = () => { try { return parseMocks(localStorage.getItem(MOCKS_KEY)); } catch { return {}; } };
export const makeBackup = (now = new Date()): Backup => ({ site: 'aiconceptory', version: 1, saved: now.toISOString(), progress: readProgress(), practice: readMarks(), mocks: mocks() });

export function restoreBackup(text: string): { lessons: number; questions: number } {
  let d: Partial<Backup>;
  try { d = JSON.parse(text) as Partial<Backup>; } catch { throw new Error('This isn’t a file from this site.'); }
  if (typeof d !== 'object' || d === null || d.site !== 'aiconceptory' || d.version !== 1) throw new Error('This isn’t a file from this site.');
  const lessons = parseProgress(JSON.stringify(d.progress ?? {})), marks = parseMarks(JSON.stringify(d.practice ?? {}));
  writeProgress({ ...lessons, ...readProgress() });
  const now = readMarks(), merged: Marks = { ...now };
  for (const [k, m] of Object.entries(marks)) if (!now[k] || Date.parse(m.at) > Date.parse(now[k].at)) merged[k] = m;   // the more recent mark counts
  writeMarks(merged);
  try { localStorage.setItem(MOCKS_KEY, JSON.stringify({ ...parseMocks(JSON.stringify(d.mocks ?? {})), ...mocks() })); } catch { /* fine without */ }
  return { lessons: Object.keys(lessons).length, questions: Object.keys(marks).length };
}
