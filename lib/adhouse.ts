// Lesson 23.14: three advertisements, one place. What do the mistakes of the click model do to winner, price and income?
export const ADS = [
  { name: 'Bakery', offer: 0.4, rate: 0.04 },
  { name: 'Bicycle shop', offer: 0.9, rate: 0.015 },
  { name: 'Law firm', offer: 3, rate: 0.004 },
] as const;
export const FLOOR = 10; // per 1,000 views
export const THIN = 0.05; // 1 in 20 non-clicks kept
export type Model = { all: number; bakery: number; thinned: boolean; floor: boolean };

export function auction(m: Model) {
  const rows = ADS.map((a, i) => {
    const p = m.thinned ? a.rate / (a.rate + (1 - a.rate) * THIN) : a.rate;
    const says = Math.min(1, p * m.all * (i === 0 ? m.bakery : 1));
    return { ...a, says, score: 1000 * a.offer * says };
  });
  const order = [0, 1, 2].sort((a, b) => rows[b].score - rows[a].score || a - b);
  const w = rows[order[0]];
  if (m.floor && w.score < FLOOR - 1e-9) return { rows, winner: -1, price: 0, income: 0 };
  const beat = Math.max(rows[order[1]].score, m.floor ? FLOOR : 0);
  const price = beat / (1000 * w.says); // just enough to stay in front
  return { rows, winner: order[0], price, income: 1000 * w.rate * price };
}
