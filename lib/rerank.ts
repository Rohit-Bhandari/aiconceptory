/** Two-stage search: the bi-encoder's order, with the first `depth` items re-sorted by the cross-encoder's score. */
export interface Candidate {
  title: string;
  bi: number;
  cross: number;
  right: boolean;
}

export function rerank(candidates: Candidate[], depth: number): Candidate[] {
  const head = candidates.slice(0, depth).sort((a, b) => b.cross - a.cross);
  return [...head, ...candidates.slice(depth)];
}

/** 1-based position of the first right answer, or 0 when it is not in the list. */
export const firstRight = (c: Candidate[]) => c.findIndex((x) => x.right) + 1;

export function duration(ms: number): string {
  if (ms < 1000) return `${ms < 10 ? ms.toFixed(1) : Math.round(ms)} ms`;
  const s = ms / 1000;
  if (s < 90) return `${s < 10 ? s.toFixed(1) : Math.round(s)} seconds`;
  const m = s / 60;
  if (m < 90) return `${Math.round(m)} minutes`;
  const h = m / 60;
  return h < 36 ? `${Math.round(h)} hours` : `${Math.round(h / 24).toLocaleString('en-US')} days`;
}
