export type HeatPage = { file: string; title: string; rows: number; cols: number; extra: number; sim: string };
export type HeatCase = { name: string; question: string; words: string[]; right: number; pages: HeatPage[] };

/** Similarities are stored as one byte per word and square: 0 = none, 255 = 1.0. */
export function decode(page: HeatPage, words: number): Uint8Array[] {
  const text = atob(page.sim);
  const size = page.rows * page.cols;
  return Array.from({ length: words }, (_, w) => Uint8Array.from({ length: size }, (_, i) => text.charCodeAt(w * size + i)));
}

/** The best square for one word, as a similarity between 0 and 1 and its place on the page. */
export function best(row: Uint8Array, cols: number) {
  let at = 0;
  for (let i = 1; i < row.length; i++) if (row[i] > row[at]) at = i;
  return { value: row[at] / 255, row: Math.floor(at / cols), col: at % cols };
}

/** The score of a page: the best square of each word, added up. `extra` is the same sum for the vectors that are not words of the question. */
export const score = (sim: Uint8Array[], page: HeatPage) => sim.reduce((s, r) => s + best(r, page.cols).value, page.extra);
