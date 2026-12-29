// Lesson 23.13: a tiny search for spare parts. Eight parts, five searches, four switches, one slider.
export const PARTS = [
  { name: 'Dishwasher filter', words: ['dishwasher', 'filter'], no: '611475', fits: 'sms46', sold: 50 },
  { name: 'Dishwasher filter', words: ['dishwasher', 'filter'], no: '611457', fits: 'sn23', sold: 900 },
  { name: 'Washing machine drain pump', words: ['washing', 'machine', 'drain', 'pump'], no: '145212', fits: 'wan28', sold: 700 },
  { name: 'Washing machine door seal', words: ['washing', 'machine', 'door', 'seal'], no: '772658', fits: 'wan28', sold: 300 },
  { name: 'Dishwasher door seal', words: ['dishwasher', 'door', 'seal'], no: '118637', fits: 'sms46', sold: 120 },
  { name: 'Cooker hood filter', words: ['cooker', 'hood', 'filter'], no: '460367', fits: 'lc64', sold: 400 },
  { name: 'Washing machine drive belt', words: ['washing', 'machine', 'drive', 'belt'], no: '439491', fits: 'wan28', sold: 90 },
  { name: 'Dishwasher spray arm', words: ['dishwasher', 'spray', 'arm'], no: '668147', fits: 'sms46', sold: 80 },
] as const;
export const SEARCHES = [
  { text: '611475', right: 0, share: 35 },
  { text: 'fitler sms46', right: 0, share: 20 },
  { text: 'cooker hood filter', right: 5, share: 20 },
  { text: 'dishwasher gasket', right: 4, share: 15 },
  { text: 'washing machine does not spin', right: 6, share: 10 },
] as const;
const MEANING: Record<string, string[]> = { gasket: ['seal'], spin: ['drive', 'belt'] };
export type Switches = { number: boolean; typos: boolean; meaning: boolean; fit: boolean; boost: number };

/** One wrong letter, or two neighbours swapped. Words of the same length only: that is enough here. */
export function near(a: string, b: string) {
  if (a.length !== b.length) return false;
  const d = [...a].flatMap((c, i) => (c === b[i] ? [] : [i]));
  return d.length === 1 || (d.length === 2 && d[1] === d[0] + 1 && a[d[0]] === b[d[1]] && a[d[1]] === b[d[0]]);
}
const sold = new Map<string, number>();
for (const p of PARTS) for (const w of [...p.words, p.no]) sold.set(w, (sold.get(w) ?? 0) + p.sold);

/** The best three parts, as places in PARTS. */
export function search(text: string, s: Switches) {
  let words = text.split(' ');
  if (s.number) {
    const hit = PARTS.findIndex((p) => p.no === text);
    if (hit >= 0) return [hit];
  }
  if (s.typos)
    words = words.map((w) => {
      let best = w, most = 10 * (sold.get(w) ?? 0.1); // a neighbour that is ten times as frequent wins
      for (const [v, n] of sold) if (n >= most && near(w, v)) { best = v; most = n + 1; }
      return best;
    });
  if (s.meaning) words = words.flatMap((w) => [w, ...(MEANING[w] ?? [])]);
  const machine = PARTS.find((p) => words.includes(p.fits))?.fits;
  return PARTS.map((p, i) => ({ i, p, hits: words.filter((w) => (p.words as readonly string[]).includes(w) || w === p.no).length }))
    .filter((x) => x.hits > 0 && !(s.fit && machine && x.p.fits !== machine))
    .map((x) => ({ i: x.i, score: 1000 * x.hits + s.boost * x.p.sold }))
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .slice(0, 3)
    .map((x) => x.i);
}
export function results(s: Switches) {
  const rows = SEARCHES.map((q) => {
    const found = search(q.text, s);
    return { ...q, found, place: found.indexOf(q.right) + 1 };
  });
  const sum = (f: (r: (typeof rows)[number]) => boolean) => rows.reduce((a, r) => a + (f(r) ? r.share : 0), 0);
  return { rows, first: sum((r) => r.place === 1), empty: sum((r) => !r.found.length), wrong: sum((r) => r.found.length > 0 && r.place !== 1) };
}
