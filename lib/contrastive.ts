// Contrastive losses for the ContrastiveExplorer widget (lesson 6.4).
// Matches PyTorch: InfoNCE is F.cross_entropy(similarities / tau, target) and the triplet loss is
// nn.TripletMarginLoss on L2-normalised embeddings.

export type Matrix = number[][];

/** Softmax of similarities / tau, computed stably. */
export function softmax(sims: number[], tau: number): number[] {
  const z = sims.map((s) => s / tau);
  const m = Math.max(...z);
  const e = z.map((v) => Math.exp(v - m));
  const total = e.reduce((a, b) => a + b, 0);
  return e.map((v) => v / total);
}

/** -log of the softmax probability of the positive: one row of InfoNCE. */
export function infoNCE(sims: number[], pos: number, tau: number): number {
  const z = sims.map((s) => s / tau);
  const m = Math.max(...z);
  const lse = m + Math.log(z.reduce((a, v) => a + Math.exp(v - m), 0));
  return lse - z[pos];
}

/** Gradient of one InfoNCE row with respect to each similarity: (p_j - [j = pos]) / tau. */
export function infoNCEGrad(sims: number[], pos: number, tau: number): number[] {
  return softmax(sims, tau).map((p, j) => (p - (j === pos ? 1 : 0)) / tau);
}

/**
 * CLIP's symmetric loss for a B x B matrix of image-text similarities whose matching pairs are
 * on the diagonal: the mean of the row-wise (image to text) and column-wise (text to image)
 * cross-entropies.
 */
export function clipLoss(S: Matrix, tau: number): number {
  const B = S.length;
  let rows = 0;
  let cols = 0;
  for (let i = 0; i < B; i++) {
    rows += infoNCE(S[i], i, tau);
    cols += infoNCE(S.map((r) => r[i]), i, tau);
  }
  return (rows / B + cols / B) / 2;
}

/** Euclidean distance between two unit vectors with cosine similarity s. */
export function unitDistance(s: number): number {
  return Math.sqrt(Math.max(0, 2 - 2 * s));
}

export function tripletLoss(dAP: number, dAN: number, margin: number): number {
  return Math.max(0, dAP - dAN + margin);
}

export type NegativeKind = 'hard' | 'semi-hard' | 'easy';

/** FaceNet's names: hard if closer than the positive, semi-hard if inside the margin, else easy. */
export function negativeKind(dAP: number, dAN: number, margin: number): NegativeKind {
  if (dAN < dAP) return 'hard';
  if (dAN < dAP + margin) return 'semi-hard';
  return 'easy';
}
