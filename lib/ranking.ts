// Ranking metrics for lesson 2.7. `rels` are graded relevance scores (0 = not relevant) in the order
// the system showed the items. Gains are linear (gain = relevance), as in scikit-learn's ndcg_score.
// Binary metrics count an item as relevant when its relevance is above 0.

export const discount = (position: number) => 1 / Math.log2(position + 1); // position starts at 1

export function dcg(rels: number[], k = rels.length): number {
  return rels.slice(0, k).reduce((s, r, i) => s + r * discount(i + 1), 0);
}

export function ndcg(rels: number[], k = rels.length): number {
  const ideal = dcg([...rels].sort((a, b) => b - a), k);
  return ideal > 0 ? dcg(rels, k) / ideal : 0;
}

export function precisionAtK(rels: number[], k: number): number {
  return rels.slice(0, k).filter((r) => r > 0).length / k;
}

export function recallAtK(rels: number[], k: number): number {
  const total = rels.filter((r) => r > 0).length;
  return total ? rels.slice(0, k).filter((r) => r > 0).length / total : 0;
}

/** 1 / position of the first relevant item, or 0 if none. Averaged over queries it is MRR. */
export function reciprocalRank(rels: number[]): number {
  const i = rels.findIndex((r) => r > 0);
  return i < 0 ? 0 : 1 / (i + 1);
}

/** Mean of precision@i over the positions i of relevant items (scikit-learn's average_precision_score). */
export function averagePrecision(rels: number[]): number {
  let hits = 0;
  let sum = 0;
  rels.forEach((r, i) => {
    if (r > 0) {
      hits += 1;
      sum += hits / (i + 1);
    }
  });
  return hits ? sum / hits : 0;
}
