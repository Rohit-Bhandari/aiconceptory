export type VectorMap = { points: number[][]; links: number[][]; centers: number[][]; cell: number[]; start: number };
export type Found = { best: number[]; compared: number[] };

const distance = (p: number[], q: number[]) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2;
const nearest = (m: VectorMap, ids: number[], q: number[], k: number) =>
  [...ids].sort((a, b) => distance(m.points[a], q) - distance(m.points[b], q) || a - b).slice(0, k);

export function searchAll(m: VectorMap, q: number[], k = 5): Found {
  const ids = m.points.map((_, i) => i);
  return { best: nearest(m, ids, q, k), compared: ids };
}

/** Looks only into the `probes` cells whose centres are nearest to the question. */
export function searchCells(m: VectorMap, q: number[], probes: number, k = 5): Found & { cells: number[] } {
  const cells = nearest({ ...m, points: m.centers }, m.centers.map((_, i) => i), q, probes);
  const compared = m.points.map((_, i) => i).filter((i) => cells.includes(m.cell[i]));
  return { best: nearest(m, compared, q, k), compared, cells };
}

/** Walks along the links. Remembers the best `effort` points, and stops when the next one to visit is worse than all of them. */
export function searchGraph(m: VectorMap, q: number[], effort: number, k = 5): Found {
  const entry: [number, number] = [distance(m.points[m.start], q), m.start];
  const order = (a: [number, number], b: [number, number]) => a[0] - b[0] || a[1] - b[1];
  const seen = new Set([m.start]);
  const visit = [entry];
  let best = [entry];
  while (visit.length) {
    visit.sort(order);
    const [d, i] = visit.shift()!;
    if (best.length === effort && d > best[best.length - 1][0]) break;
    for (const j of m.links[i]) {
      if (seen.has(j)) continue;
      seen.add(j);
      const dj = distance(m.points[j], q);
      if (best.length < effort || dj < best[best.length - 1][0]) {
        visit.push([dj, j]);
        best = [...best, [dj, j] as [number, number]].sort(order).slice(0, effort);
      }
    }
  }
  return { best: best.slice(0, k).map((x) => x[1]), compared: [...seen] };
}
