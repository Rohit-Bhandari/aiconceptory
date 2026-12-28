// Lesson 23.2: the numbers of an invented app that turns a photo of the fridge into a recipe.
export type Model = 'small' | 'middle' | 'own';
export const PHOTOS = 1.5; // per person and day
export const PHOTO_KB = 300;
export const READ = 1200; // tokens per photo with instructions
export const INCOME = 0.3; // dollars that a person brings in per month
/** dollars per million tokens, read and written: Claude Haiku 5.5 and Sonnet 5.6 in December 2026 */
export const PRICE = { small: [0.1, 0.5], middle: [2, 10] } as const;
export const CARD = { tokens: 2000, load: 0.7, hour: 2.5 }; // what a rented card writes per second (from a load test), how full, dollars per hour

export type Sketch = { people: number; peak: number; written: number; days: number; model: Model };

export function napkin({ people, peak, written, days, model }: Sketch) {
  const perDay = people * PHOTOS;
  const usual = perDay / 86_400;
  const rush = usual * peak;
  const terabytes = (perDay * PHOTO_KB * days) / 1e9;
  const cards = Math.max(1, Math.ceil((rush * written) / (CARD.tokens * CARD.load) - 1e-9));
  const month = model === 'own' ? cards * CARD.hour * 720 : (perDay * 30 * (READ * PRICE[model][0] + written * PRICE[model][1])) / 1e6;
  return { usual, rush, terabytes, cards, month, perPerson: month / people };
}
