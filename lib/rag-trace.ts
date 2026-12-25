export type Verdict = 'right' | 'memory' | 'search' | 'model';

/** Says which step of a RAG system is to blame for an answer. `found` is null when no documents were used. */
export function verdict(ok: boolean, needs: number[], found: number[] | null): Verdict {
  if (ok) return 'right';
  if (!found) return 'memory';
  return needs.every((n) => found.includes(n)) ? 'model' : 'search';
}
