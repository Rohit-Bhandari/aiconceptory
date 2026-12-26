// Lesson 15.2: five checkers vote on 1,000 offers, 50 of which are frauds.
export const FRAUDS = 50;
export const HONEST = 950;
export const VOTERS = 5;
export const FINDS = 0.7; // one checker finds a fraud
export const ACCUSES = 0.1; // one checker accuses an honest seller
export const SAME = 0.7; // share of offers on which similar checkers all answer alike

function choose(n: number, k: number): number {
  return k === 0 ? 1 : (choose(n, k - 1) * (n - k + 1)) / k;
}

/** Chance of at least `needed` yes votes. `same` is the share of cases in which all voters answer alike. */
export function atLeast(p: number, needed: number, same = 0) {
  let sum = 0;
  for (let k = needed; k <= VOTERS; k++) sum += choose(VOTERS, k) * p ** k * (1 - p) ** (VOTERS - k);
  return same * p + (1 - same) * sum;
}

export function vote(needed: number, alike: boolean) {
  const same = alike ? SAME : 0;
  return { caught: FRAUDS * atLeast(FINDS, needed, same), accused: HONEST * atLeast(ACCUSES, needed, same) };
}
