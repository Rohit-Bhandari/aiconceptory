// Lesson 23.17: every evening, the plan for tomorrow is made from tonight's numbers. What does the company do to itself?
export const WISHES = 300; // people who want something, every night
export const PER_COURIER = 20; // deliveries one courier can manage in a night
export const NIGHTS = 14;
export type Night = { couriers: number; promise: number; orders: number; error: number; euros: number };

/** Share of people who leave when they see this promise. */
export const leaves = (promise: number) => Math.min(0.95, Math.max(0, (promise - 25) / 50));

/** Typical minutes, promise and orders settle against each other: a long promise deters people, fewer orders are quicker. */
export function settle(couriers: number, factor: number) {
  let lo = 18;
  let hi = 400;
  for (let i = 0; i < 80; i++) {
    const t = (lo + hi) / 2;
    const load = (WISHES * (1 - leaves(t * factor))) / (PER_COURIER * couriers);
    if (18 + 22 * load * load > t) lo = t;
    else hi = t;
  }
  return { promise: lo * factor, orders: WISHES * (1 - leaves(lo * factor)) };
}
export function fortnight(safe: boolean, wishes: boolean, ill: boolean): Night[] {
  let couriers = 15;
  let plan = WISHES;
  const out: Night[] = [];
  for (let n = 1; n <= NIGHTS; n++) {
    const here = couriers - (ill && n === 4 ? 3 : 0);
    const { promise, orders } = settle(here, safe ? 1.4 : 1);
    out.push({ couriers: here, promise, orders, error: Math.abs(plan - orders) / orders, euros: 15 * orders - 90 * here - 8 * orders * (safe ? 0.1 : 0.5) });
    plan = wishes ? WISHES : orders;
    couriers = Math.max(1, Math.floor(plan / PER_COURIER + 0.5));
  }
  return out;
}
