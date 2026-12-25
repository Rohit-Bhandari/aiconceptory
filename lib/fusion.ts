export type FusionCase = { label: string; question: string; texts: string[]; right: number[]; keyword: number[]; vector: number[] };
export type Fused = { id: number; points: number; keyword: number; vector: number };

/** Reciprocal rank fusion of two lists of text numbers. Places start at 1; 0 means "not in this list". Ties keep the order: keyword list first. */
export function fuse(keyword: number[], vector: number[], k: number, vectorWeight = 1): Fused[] {
  const ids = [...new Set([...keyword, ...vector])];
  const all = ids.map((id) => {
    const [a, b] = [keyword.indexOf(id) + 1, vector.indexOf(id) + 1];
    return { id, keyword: a, vector: b, points: (a ? 1 / (k + a) : 0) + (b ? vectorWeight / (k + b) : 0) };
  });
  const rounded = (x: Fused) => Math.round(x.points * 1e12);
  return all.sort((x, y) => rounded(y) - rounded(x));
}
