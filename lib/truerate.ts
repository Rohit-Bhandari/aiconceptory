// Lesson 20.2: a judge says "x% are good". It overlooks bad ones and rejects good ones. What is the real share?
export const JUDGED = 1000; // answers that the judge has seen

export type Judge = { good: number; bad: number; labels: number };

/** good: share of really good answers it lets through; bad: share of really bad ones it catches; labels: checked by people, of each kind. */
export function trueRate(said: number, { good, bad, labels }: Judge) {
  const power = good + bad - 1; // 1 = perfect, 0 = throws a coin
  if (power <= 0.001) return null;
  const rate = (said + bad - 1) / power;
  const spread = Math.sqrt(
    (said * (1 - said)) / JUDGED + ((1 - rate) ** 2 * bad * (1 - bad)) / labels + (rate ** 2 * good * (1 - good)) / labels,
  ) / power;
  const clamp = (x: number) => Math.min(1, Math.max(0, x));
  return { power, rate: clamp(rate), low: clamp(rate - 1.96 * spread), high: clamp(rate + 1.96 * spread), possible: rate >= 0 && rate <= 1, margin: 1.96 * spread };
}
