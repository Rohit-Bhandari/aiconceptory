// Lesson 22.2: the same model at a provider or on your own graphics cards. What decides is how evenly the work arrives.
export const READ = 1500; // tokens per request
export const WRITTEN = 300;
export const PRICE = { read: 0.2, written: 0.8 }; // dollars per million tokens for an open model at a provider
export const CARD = { perSecond: 5, rent: 2 }; // requests per second within the time limit, dollars per hour
export const TARGET = 0.7; // plan for 70% load at the peak
export const NIGHT_SPEED = 2; // nobody is waiting: larger groups, twice as many per second
export const PEOPLE = 1500; // dollars a month for looking after it
export const HOURS = 730; // per month
const DAYS = HOURS / 24;

export type Shape = 'shifts' | 'day' | 'even' | 'night';
export const PEAK: Record<Exclude<Shape, 'night'>, number> = { shifts: 8, day: 3, even: 1.2 }; // busiest moment / average
export const VOLUMES = [3_000, 30_000, 300_000, 3_000_000] as const;

export function provider(perDay: number, shape: Shape): number {
  const each = (READ * PRICE.read + WRITTEN * PRICE.written) / 1e6;
  return perDay * DAYS * each * (shape === 'night' ? 0.5 : 1); // overnight jobs cost half
}

export function own(perDay: number, shape: Shape, people: boolean): { cards: number; busy: number; dollars: number } {
  const extra = people ? PEOPLE : 0;
  if (shape === 'night') {
    const hours = perDay / (CARD.perSecond * NIGHT_SPEED) / 3600; // of card time, then switched off
    return { cards: Math.max(1, Math.ceil(hours / 8)), busy: 1, dollars: hours * CARD.rent * DAYS + extra };
  }
  const average = perDay / 86_400;
  const cards = Math.ceil((average * PEAK[shape]) / (CARD.perSecond * TARGET)) + 1; // one spare
  return { cards, busy: average / CARD.perSecond / cards, dollars: cards * CARD.rent * HOURS + extra };
}

/** How busy a card has to be on average before it costs less than the provider. */
export const breakEven = () => CARD.rent / ((CARD.perSecond * 3600 * (READ * PRICE.read + WRITTEN * PRICE.written)) / 1e6);
