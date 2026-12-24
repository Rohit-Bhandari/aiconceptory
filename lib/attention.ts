/** Scaled dot-product attention for one head. Matches torch.nn.functional.scaled_dot_product_attention (tests/attention.test.tsx). */
export interface AttentionResult {
  /** q · k for every query (row) and key (column) */
  raw: number[][];
  /** after dividing by √d_k and masking; blocked cells are -Infinity */
  scores: number[][];
  weights: number[][];
  output: number[][];
}

export function softmax(row: number[]): number[] {
  const top = Math.max(...row);
  const e = row.map((x) => Math.exp(x - top));
  const sum = e.reduce((a, b) => a + b, 0);
  return e.map((x) => x / sum);
}

export function attention(
  q: number[][],
  k: number[][],
  v: number[][],
  { scale = true, causal = false }: { scale?: boolean; causal?: boolean } = {},
): AttentionResult {
  const root = scale ? Math.sqrt(q[0].length) : 1;
  const raw = q.map((qi) => k.map((kj) => qi.reduce((s, x, d) => s + x * kj[d], 0)));
  const scores = raw.map((row, i) => row.map((s, j) => (causal && j > i ? -Infinity : s / root)));
  const weights = scores.map(softmax);
  const output = weights.map((w) => v[0].map((_, d) => w.reduce((s, wj, j) => s + wj * v[j][d], 0)));
  return { raw, scores, weights, output };
}
