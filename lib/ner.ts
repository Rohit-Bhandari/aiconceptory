/** Entity-level scoring of BIO tags. Matches seqeval's default (non-strict) mode; checked in tests/nlp-tasks.test.tsx. */
export interface Span {
  type: string;
  start: number;
  /** exclusive */
  end: number;
}

export function spans(tags: string[]): Span[] {
  const out: Span[] = [];
  let open: Span | null = null;
  tags.forEach((t, i) => {
    const type = t.slice(2);
    if (open && (t === 'O' || t[0] === 'B' || type !== open.type)) {
      out.push({ ...open, end: i });
      open = null;
    }
    if (t !== 'O' && !open) open = { type, start: i, end: i + 1 };
  });
  if (open) out.push({ ...(open as Span), end: tags.length });
  return out;
}

const key = (s: Span) => `${s.type}:${s.start}:${s.end}`;

export interface NerScore {
  gold: Span[];
  predicted: Span[];
  correct: number;
  precision: number;
  recall: number;
  f1: number;
  wordAccuracy: number;
}

export function scoreTags(gold: string[], pred: string[]): NerScore {
  const g = spans(gold);
  const p = spans(pred);
  const keys = new Set(g.map(key));
  const correct = p.filter((s) => keys.has(key(s))).length;
  const precision = p.length ? correct / p.length : 0;
  const recall = g.length ? correct / g.length : 0;
  return {
    gold: g,
    predicted: p,
    correct,
    precision,
    recall,
    f1: correct ? (2 * precision * recall) / (precision + recall) : 0,
    wordAccuracy: gold.filter((t, i) => t === pred[i]).length / gold.length,
  };
}
