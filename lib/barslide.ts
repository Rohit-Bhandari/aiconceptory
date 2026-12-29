/** A robot barkeeper slides glasses along the counter. Lengths in cm. How far a glass slides: v² / (2 · friction · g). */
const G = 981, GUESS = 0.25, GLASSES = 200;
export const TARGET = 100, TOLERANCE = 8;
export const COUNTERS = { same: { name: 'as in the simulation', mid: 0.25, spread: 0 }, wet: { name: 'wet', mid: 0.1, spread: 0 }, changing: { name: 'dry here, wet there', mid: 0.25, spread: 0.15 } } as const;
export type Counter = keyof typeof COUNTERS;
export type Setup = { counter: Counter; width: number; measured: boolean; watch: boolean };

function dice(seed: number) {
  let x = seed;
  const uniform = () => (x = (x * 16807) % 2147483647) / 2147483647;
  return { uniform, normal: () => { let t = 0; for (let i = 0; i < 12; i++) t += uniform(); return t - 6; } };
}
const range = ({ counter, width, measured }: Setup) => { const c = measured ? COUNTERS[counter].mid : GUESS; return [Math.max(0.05, c * (1 - width / 100)), c * (1 + width / 100)]; };

/** Practising in the simulation: which push hits on most of 41 counters? */
export function practise(lo: number, hi: number) {
  const hits = Array.from({ length: 400 }, (_, i) => {
    let n = 0;
    for (let j = 0; j <= 40; j++) if (Math.abs((60 + i) ** 2 / (2 * (lo + ((hi - lo) * j) / 40) * G) - TARGET) <= TOLERANCE) n++;
    return n;
  });
  const best = Math.max(...hits), good = hits.flatMap((n, i) => (n === best ? [60 + i] : []));
  return { push: good[Math.floor(good.length / 2)], share: best / 41 };
}
export function evening(s: Setup) {
  const [lo, hi] = range(s), { push, share } = practise(lo, hi), { mid, spread } = COUNTERS[s.counter], r = dice(7);
  const ends = Array.from({ length: GLASSES }, () => {
    const friction = (mid + spread * (2 * r.uniform() - 1)) * (1 + 0.02 * r.normal());
    const slide = (v: number) => (v * (1 + 0.005 * r.normal())) ** 2 / (2 * friction * G);
    if (!s.watch) return slide(push);
    const first = Math.sqrt(2 * lo * G * 60), at = slide(first); // careful first push, then look
    if (at >= TARGET) return at;
    const felt = Math.min(hi, Math.max(lo, first ** 2 / (2 * G * at))); // it can only believe what it has met in practice
    return at + slide(Math.sqrt(2 * felt * G * (TARGET - at)));
  });
  return { lo, hi, share, ends, hit: ends.filter((e) => Math.abs(e - TARGET) <= TOLERANCE).length / GLASSES };
}
