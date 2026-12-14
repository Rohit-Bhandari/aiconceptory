// Entropy, cross-entropy and KL divergence for discrete distributions, for lesson 1.6.
// All functions take probability vectors and a log base (2 gives bits, Math.E gives nats).

export const normalize = (w: number[]) => {
  const s = w.reduce((a, b) => a + b, 0);
  return s > 0 ? w.map((x) => x / s) : w.map(() => 1 / w.length);
};

/** H(p) = −Σ p log p, with 0 log 0 taken as 0. */
export function entropy(p: number[], base = 2): number {
  return -p.reduce((s, pi) => (pi > 0 ? s + pi * Math.log(pi) : s), 0) / Math.log(base) + 0; // + 0 turns −0 into 0
}

/** H(p, q) = −Σ p log q. Infinite if q is 0 where p is not. */
export function crossEntropy(p: number[], q: number[], base = 2): number {
  let s = 0;
  for (let i = 0; i < p.length; i++) {
    if (p[i] === 0) continue;
    if (q[i] === 0) return Infinity;
    s -= p[i] * Math.log(q[i]);
  }
  return s / Math.log(base);
}

/** KL(p ‖ q) = Σ p log(p / q) = H(p, q) − H(p). Never negative; 0 only when q = p. */
export function kl(p: number[], q: number[], base = 2): number {
  let s = 0;
  for (let i = 0; i < p.length; i++) {
    if (p[i] === 0) continue;
    if (q[i] === 0) return Infinity;
    s += p[i] * Math.log(p[i] / q[i]);
  }
  return s / Math.log(base);
}
