/** How much of an improvement is one's own? A district with the new model, one without, and the spread. */
export const NORTH = { before: 12.4, after: 7.1 };
export const SOUTH_BEFORE = 11.8;
export const SPREAD = 7;
export type Honest = { raw: number; rawPct: number; trend: number; without: number; own: number; ownPct: number; give: number; low: number; high: number; clear: boolean };
/** `reports` is the number of dangerous potholes per district and period. */
export function honest(southAfter: number, reports: number): Honest {
  const raw = NORTH.before - NORTH.after, trend = SOUTH_BEFORE - southAfter, own = raw - trend, without = NORTH.before - trend;
  const give = 1.96 * SPREAD * Math.sqrt(4 / reports);
  return { raw, rawPct: raw / NORTH.before, trend, without, own, ownPct: own / without, give, low: own - give, high: own + give, clear: own - give > 0 || own + give < 0 };
}
export const NEXT = ['“What else changed in that time?”', '“Could that be chance?”', '“Why is the south a fair comparison?”'];
export function sentence(level: number, h: Honest): string {
  const d = (x: number) => Math.abs(x).toFixed(1);
  if (level === 0) return `“My model made repairs ${Math.round(100 * h.rawPct)}% faster.”`;
  const other = Math.abs(h.trend) < 0.05 ? 'In the south, without the model, nothing changed.' : h.trend > 0 ? `But the south, without the model, also got ${d(h.trend)} days faster.` : `In the same time, the south, without the model, got ${d(h.trend)} days slower.`;
  const start = `“In the north, it went from ${NORTH.before} to ${NORTH.after} days. ${other}`;
  if (level === 1) return h.own > 0.05 ? `${start} So I put my part at about ${d(h.own)} days.”` : `${start} So I can’t show that my model did anything.”`;
  return h.clear && h.own > 0 ? `${start} So my part is about ${d(h.own)} days, give or take ${d(h.give)}.”` : `${start} That leaves ${h.own < 0 ? 'minus ' : ''}${d(h.own)} days, give or take ${d(h.give)}. It could still be chance, so I can’t claim it yet.”`;
}
