// Lesson 20.1: try k prompts on the same n questions, keep the best score. How much of it is luck?
export const TRIES = [1, 5, 20, 50] as const;
export const SIZES = [50, 200, 1000] as const;
export const REAL = 0.8; // what every prompt is really worth
export const BETTER = 0.85; // the one that is really better, if there is one

/** P(X = x) for x right answers out of n, computed step by step so that large n does not overflow. */
export function binomial(n: number, p: number): number[] {
  const log = [n * Math.log(1 - p)];
  for (let x = 1; x <= n; x++) log.push(log[x - 1] + Math.log((n - x + 1) / x) + Math.log(p / (1 - p)));
  return log.map(Math.exp);
}

/** Exact expected score of the winner, and how often the really better prompt is the winner (ties are drawn by lot). */
export function bestOfMany(k: number, n: number, one: boolean) {
  const f = binomial(n, REAL);
  const g = one ? binomial(n, BETTER) : f;
  let F = 0, G = 0, below = 0, seen = 0, found = 0;
  for (let x = 0; x <= n; x++) {
    const F0 = F;
    F += f[x];
    G += g[x];
    const atMost = G * F ** (k - 1);
    seen += (x / n) * (atMost - below);
    below = atMost;
    if (one && f[x] > 1e-300) found += (g[x] * (F ** k - F0 ** k)) / (k * f[x]);
  }
  return { seen, found, real: one ? REAL + (BETTER - REAL) * found : REAL };
}
