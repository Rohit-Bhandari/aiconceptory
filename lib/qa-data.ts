import fs from 'node:fs';
import path from 'node:path';
import { curriculum } from '@/scripts/curriculum';
import { qaSchema, type QAData } from './qa-schema';
import { source } from './source';
import type { PracticeIndex } from './practice';
import type { SearchIndex, SearchText } from './site-search';

const DIR = path.join(process.cwd(), 'content', 'qa');
export const qaLessons = () => fs.readdirSync(DIR).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5));
export const readQA = (lesson: string): QAData => qaSchema.parse(JSON.parse(fs.readFileSync(path.join(DIR, `${lesson}.json`), 'utf8')));

/** Published lessons in course order; the start page comes first. */
function pages() {
  const all = source.getPages().filter((p) => p.data.status === 'published');
  const order = new Map(curriculum.flatMap((t) => t.modules.flatMap((m) => m.lessons.map((l) => l.id))).map((id, i) => [id, i]));
  return all.sort((a, b) => (order.get(a.data.id) ?? -1) - (order.get(b.data.id) ?? -1));
}
const moduleOf = new Map(curriculum.flatMap((t) => t.modules.flatMap((m) => m.lessons.map((l) => [l.id, { tab: t.title, number: m.number, title: m.title }] as const))));
/** The questions of one page: the file is named in its <InterviewQA lesson="…" />, which is the lesson's id. */
const questionsOf = (id: string) => (fs.existsSync(path.join(DIR, `${id}.json`)) ? readQA(id).questions : []);

export function practiceIndex(): PracticeIndex {
  const lessons: PracticeIndex['lessons'] = [], questions: PracticeIndex['questions'] = [];
  for (const p of pages()) {
    const qs = questionsOf(p.data.id), mod = moduleOf.get(p.data.id);
    if (!qs.length) continue;
    lessons.push({ id: p.data.id, url: p.url, name: `${mod ? `${p.data.number} ` : ''}${p.data.title}`, module: mod?.number ?? 0 });
    for (const q of qs) questions.push({ key: `${p.data.id}/${q.id}`, lesson: lessons.length - 1, id: q.id, tier: (['must', 'often', 'senior'] as const).indexOf(q.tier) as 0 | 1 | 2, text: q.question, asked: q.reported.map((r) => [r.company, r.year]) });
  }
  return { modules: curriculum.flatMap((t) => t.modules.map((m) => ({ number: m.number, title: m.title }))), lessons, questions };
}

/** Lesson text without components, table lines and formatting signs. */
export function plainText(s: string): string {
  if (/^\s*<[A-Z]/.test(s)) return '';
  const t = s.startsWith('|') ? (s.trim().split('\n').at(-1) ?? '').split('|').map((c) => c.trim()).filter(Boolean).join(' · ') : s;
  return t.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*`]/g, '').replace(/\\([<{*_])/g, '$1').replace(/\s+/g, ' ').trim();
}
export async function searchData(): Promise<{ index: SearchIndex; text: SearchText }> {
  const index: SearchIndex = { lessons: [], questions: [] }, text: SearchText = [];
  for (const p of pages()) {
    const { structuredData } = await p.data.load(), i = index.lessons.length, mod = moduleOf.get(p.data.id);
    const headings = structuredData.headings.map((h) => [h.id, plainText(h.content)] as [string, string]), at = new Map(headings.map(([id], k) => [id, k]));
    index.lessons.push({ url: p.url, title: p.data.title, description: p.data.description ?? '', crumbs: mod ? [mod.tab, `${mod.number}. ${mod.title}`] : [], headings });
    for (const q of questionsOf(p.data.id)) index.questions.push([i, q.id, q.question]);
    for (const c of structuredData.contents) { const t = plainText(c.content); if (t.length > 12) text.push([i, c.heading ? (at.get(c.heading) ?? -1) : -1, t]); }
  }
  return { index, text };
}
