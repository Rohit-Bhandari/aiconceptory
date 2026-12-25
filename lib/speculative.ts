/** Tokens per pass of the large model if each guess is accepted with probability a. */
export const tokensPerRound = (a: number, k: number) => (a >= 1 ? k + 1 : (1 - a ** (k + 1)) / (1 - a));

/** cost: time of one pass of the draft, compared with one pass of the large model. */
export const speedup = (a: number, k: number, cost: number) => tokensPerRound(a, k) / (1 + k * cost);
