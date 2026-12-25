export type CacheCase = {
  /** The new question, the most similar stored one with its answer, and their similarity. */
  asked: string;
  stored: string;
  answer: string;
  similarity: number;
  /** Does the stored answer really fit? */
  fits: boolean;
  /** Did the language model say yes in the second check? */
  check: boolean;
};

export function served(cases: CacheCase[], limit: number, withCheck: boolean) {
  const hits = cases.filter((c) => c.similarity >= limit && (!withCheck || c.check));
  const right = hits.filter((c) => c.fits).length;
  return { hits, right, wrong: hits.length - right };
}
