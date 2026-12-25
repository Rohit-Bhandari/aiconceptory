export type Way = 'question' | 'rewrite' | 'versions' | 'invented';
export type QueryCase = { label: string; question: string; rewrite: string; versions: string[]; invented: string; note: string; right: number[]; texts: string[]; lists: Record<Way, number[][]> };

/** Reciprocal rank fusion of any number of lists. Ties keep the order in which texts first appear. */
export function fuseLists(lists: number[][], k = 60): number[] {
  const points = new Map<number, number>();
  for (const list of lists) list.forEach((id, i) => points.set(id, (points.get(id) ?? 0) + 1 / (k + i + 1)));
  const rounded = (x: number) => Math.round(x * 1e12);
  return [...points.keys()].sort((a, b) => rounded(points.get(b)!) - rounded(points.get(a)!));
}

/** Place of the first right text, starting at 1; 0 if it is not in the list. */
export const firstRight = (list: number[], right: number[]) => list.findIndex((id) => right.includes(id)) + 1;

export const combine = (c: QueryCase, ways: Way[]) => fuseLists(ways.flatMap((w) => c.lists[w]));
