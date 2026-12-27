// Lesson 21.5: what lies on each card during training, and does it fit?
export type Method = 'ddp' | 'zero1' | 'zero2' | 'zero3';
export const CARD = 80; // GB per card
export const RESERVED = 20; // GB for the intermediate results of the forward pass, a rough assumption

/** GB on each card. 2 bytes per weight, 2 per gradient, 12 for AdamW (an exact copy, and two averages). */
export function perCard(method: Method, cards: number, billions: number) {
  const share = (split: boolean) => (split ? 1 / cards : 1);
  const weights = 2 * billions * share(method === 'zero3');
  const gradients = 2 * billions * share(method === 'zero2' || method === 'zero3');
  const optimiser = 12 * billions * share(method !== 'ddp');
  const total = weights + gradients + optimiser;
  return { weights, gradients, optimiser, total, fits: total <= CARD - RESERVED };
}

/** GB that each card sends per step. ZeRO-3 also has to fetch the weights twice. */
export function sent(method: Method, cards: number, billions: number): number {
  return ((method === 'zero3' ? 3 : 2) * 2 * billions * (cards - 1)) / cards;
}
