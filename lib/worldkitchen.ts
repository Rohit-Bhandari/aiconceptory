export type Lang = 'en' | 'de' | 'fi' | 'sw';
// fit: 3 = exactly what was asked for (flatbread without yeast), 0 = something else. extra: small differences in the wording.
export const RECIPES: { lang: Lang; title: string; fit: number; extra: number }[] = [
  { lang: 'en', title: 'Skillet flatbread', fit: 3, extra: 0 },
  { lang: 'en', title: 'Yoghurt naan, no yeast', fit: 3, extra: -0.02 },
  { lang: 'en', title: 'Soda bread', fit: 2, extra: 0.01 },
  { lang: 'en', title: 'Banana bread', fit: 1, extra: 0.03 },
  { lang: 'en', title: 'Overnight pizza dough', fit: 0, extra: 0.02 },
  { lang: 'en', title: 'Classic white loaf', fit: 0, extra: 0 },
  { lang: 'de', title: 'Fladenbrot aus der Pfanne', fit: 3, extra: 0 },
  { lang: 'de', title: 'Sodabrot', fit: 2, extra: 0.01 },
  { lang: 'de', title: 'Hefezopf', fit: 0, extra: 0.02 },
  { lang: 'de', title: 'Pizzateig über Nacht', fit: 0, extra: 0 },
  { lang: 'fi', title: 'Ohrarieska', fit: 3, extra: 0 },
  { lang: 'fi', title: 'Perunarieska', fit: 3, extra: -0.01 },
  { lang: 'fi', title: 'Pulla', fit: 0, extra: 0.04 },
  { lang: 'fi', title: 'Ruisleipä', fit: 0, extra: 0.02 },
  { lang: 'sw', title: 'Chapati', fit: 3, extra: -0.03 },
  { lang: 'sw', title: 'Mandazi', fit: 1, extra: 0.02 },
  { lang: 'sw', title: 'Mkate wa sinia', fit: 0, extra: 0.05 },
  { lang: 'sw', title: 'Kaimati', fit: 0, extra: 0.03 },
];
export const LANGS: { id: Lang; name: string; knows: number; share: number }[] = [
  { id: 'en', name: 'English', knows: 1, share: 0.7 },
  { id: 'de', name: 'German', knows: 1, share: 0.2 },
  { id: 'fi', name: 'Finnish', knows: 0.8, share: 0.06 },
  { id: 'sw', name: 'Swahili', knows: 0.2, share: 0.04 },
];
const knows = Object.fromEntries(LANGS.map((l) => [l.id, l.knows])) as Record<Lang, number>;
export interface Setting { neutral: boolean; bonus: number; words: boolean }

export function search(q: Lang, s: Setting): number[] {
  const score = RECIPES.map((r) => {
    const own = r.lang === q;
    let v = 0.5 + 0.08 * r.fit * Math.min(knows[q], knows[r.lang]) + r.extra;
    if (!s.neutral) v += (own ? 0.07 : 0) + (r.lang === 'en' ? 0.1 : 0);
    if (own) v += s.bonus / 100 + (s.words ? 0.06 * r.fit : 0);
    return Math.round(v * 1e9);
  });
  return RECIPES.map((_, i) => i).sort((a, b) => score[b] - score[a] || a - b);
}
/** How useful a recipe is: it fits, and one can read it without a translation. */
export const use = (q: Lang, i: number) => Math.max(0, RECIPES[i].fit - (RECIPES[i].lang === q ? 0 : 1));
export function quality(q: Lang, order: number[], k = 5): number {
  const sum = (g: number[]) => g.slice(0, k).reduce((s, v, i) => s + (2 ** v - 1) / Math.log2(i + 2), 0);
  const g = order.map((i) => use(q, i));
  return sum(g) / sum([...g].sort((a, b) => b - a));
}
export function all(s: Setting) {
  const per = Object.fromEntries(LANGS.map((l) => [l.id, quality(l.id, search(l.id, s))])) as Record<Lang, number>;
  return { per, average: LANGS.reduce((t, l) => t + l.share * per[l.id], 0) };
}
