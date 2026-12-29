/** Search in the browser over lessons, headings, interview questions and, once loaded, the lesson text. */
export type SearchLesson = { url: string; title: string; description: string; crumbs: string[]; headings: [anchor: string, title: string][] };
export type SearchIndex = { lessons: SearchLesson[]; questions: [lesson: number, id: string, text: string][] };
/** heading -1: text before the first heading */
export type SearchText = [lesson: number, heading: number, text: string][];
export type SearchHit = { id: string; url: string; type: 'page' | 'heading' | 'text'; content: string; breadcrumbs?: string[] };

export const normalise = (s: string) => ` ${s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}+#]+/gu, ' ').trim()} `;
const cache = new WeakMap<object, string[]>();
function normalised<T extends object>(list: T[], pick: (x: T) => string): string[] {
  let n = cache.get(list);
  if (!n) cache.set(list, (n = list.map((x) => normalise(pick(x)))));
  return n;
}
/** A lesson text shortened to the part around the first hit. */
export function excerpt(text: string, token: string, size = 160): string {
  const at = text.toLowerCase().indexOf(token);
  if (text.length <= size || at < 0) return text.slice(0, size) + (text.length > size ? '…' : '');
  const from = Math.max(0, text.lastIndexOf(' ', Math.max(0, at - size / 3)) + 1), end = text.indexOf(' ', from + size);
  return (from ? '…' : '') + text.slice(from, end < 0 ? undefined : end) + (end < 0 ? '' : '…');
}

/** The dialog shows Markdown, so signs in the text are escaped. */
const md = (s: string) => s.replace(/[\\<>*_`[\]|$~]/g, '\\$&');

type Unit = { score: number; order: number; hit: SearchHit };
export function searchSite(index: SearchIndex, text: SearchText | null, query: string, maxLessons = 12): SearchHit[] {
  const tokens = [...new Set(normalise(query).trim().split(' ').filter(Boolean))];
  if (!tokens.length) return [];
  const phrase = ` ${normalise(query).trim()}`;
  const titles = normalised(index.lessons, (l) => l.title), blurbs = index.lessons.map((l) => normalise(l.description));
  const found = index.lessons.map(() => ({ score: 0, units: [] as Unit[] }));
  // Every word must be there. It may be spread over the title and the unit, but the unit has to add at least one.
  const match = (unit: string, title: string) => {
    let own = 0;
    for (const t of tokens) if (unit.includes(` ${t}`)) own++; else if (!title.includes(` ${t}`)) return 0;
    return own ? (own / tokens.length) * (tokens.length > 1 && unit.includes(phrase) ? 2 : 1) : 0;
  };
  index.lessons.forEach((l, i) => {
    const f = found[i];
    f.score += 100 * match(titles[i], '') + 15 * match(blurbs[i], titles[i]);
    l.headings.forEach(([anchor, title], k) => {
      const m = match(normalise(title), titles[i]);
      if (m) { f.score += 20 * m; f.units.push({ score: 3 * m, order: k, hit: { id: `${l.url}#${anchor}`, url: `${l.url}#${anchor}`, type: 'heading', content: md(title) } }); }
    });
  });
  const qs = normalised(index.questions, (q) => q[2]);
  index.questions.forEach(([i, id, q], k) => {
    const m = match(qs[k], titles[i]);
    if (m) { const url = `${index.lessons[i].url}#q-${id}`; found[i].score += 12 * m; found[i].units.push({ score: 2.5 * m, order: k, hit: { id: url, url, type: 'text', content: `Interview question: ${md(q)}` } }); }
  });
  if (text) {
    const ts = normalised(text, (t) => t[2]);
    text.forEach(([i, h, body], k) => {
      const m = match(ts[k], titles[i]);
      if (m) {
        const l = index.lessons[i], url = h < 0 ? l.url : `${l.url}#${l.headings[h][0]}`;
        found[i].score += Math.min(3 * m, 6); found[i].units.push({ score: m, order: k, hit: { id: `${l.url}?t=${k}`, url, type: 'text', content: md(excerpt(body, tokens.find((t) => ts[k].includes(` ${t}`))!)) } });
      }
    });
  }
  return found
    .map((f, i) => ({ ...f, i })).filter((f) => f.score > 0)
    .sort((a, b) => b.score - a.score || a.i - b.i).slice(0, maxLessons)
    .flatMap(({ i, units }) => {
      const l = index.lessons[i];
      return [{ id: l.url, url: l.url, type: 'page' as const, content: md(l.title), breadcrumbs: l.crumbs }, ...units.sort((a, b) => b.score - a.score || a.order - b.order).slice(0, 5).map((u) => u.hit)];
    });
}
