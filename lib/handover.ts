// Lesson 14.8: 1,000 messages, grouped by how certain the system is. Which ones may it answer alone?
/** Group i holds messages with a certainty from 10*i to 10*(i+1) percent. */
export const GROUPS = [
  { count: 40, right: 0.15 },
  { count: 50, right: 0.25 },
  { count: 60, right: 0.35 },
  { count: 70, right: 0.48 },
  { count: 90, right: 0.6 },
  { count: 110, right: 0.72 },
  { count: 130, right: 0.83 },
  { count: 150, right: 0.91 },
  { count: 160, right: 0.96 },
  { count: 140, right: 0.99 },
];
export const TOTAL = 1000;
export const PERSON = 6; // dollars per case
export const MACHINE = 0.1;

export const TOPICS = [
  { name: 'Opening hours', damage: 5 },
  { name: 'A bill', damage: 50 },
  { name: 'Cancelling a contract', damage: 500 },
];

/** Messages with a certainty of at least `limit` percent (a multiple of 10) are answered by the machine alone. */
export function outcome(limit: number, damage: number) {
  const alone = GROUPS.slice(limit / 10);
  const machine = alone.reduce((s, g) => s + g.count, 0);
  const wrong = alone.reduce((s, g) => s + g.count * (1 - g.right), 0);
  return { machine, person: TOTAL - machine, wrong, cost: machine * MACHINE + (TOTAL - machine) * PERSON + wrong * damage };
}

export const LIMITS = Array.from({ length: 11 }, (_, i) => 10 * i);

export function cheapest(damage: number) {
  return LIMITS.reduce((best, l) => (outcome(l, damage).cost < outcome(best, damage).cost ? l : best), 0);
}
