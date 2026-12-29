/** A brush has to stay on a row of rolls. y = distance from the middle; beyond 1 it brushes the table. */
const GROW = 1.4, BUMP = 0.12, CALM = 0.05, WOBBLE = 0.1;
export type Hand = 'calm' | 'wobbly';
type Point = { y: number; a: number };

export function dice(seed: number) {
  let x = seed;
  const u = () => (x = (x * 16807) % 2147483647) / 2147483647;
  return () => { let t = 0; for (let i = 0; i < 12; i++) t += u(); return t - 6; };
}
const expert = (y: number) => -0.95 * y;

export function demonstrations(count: number, hand: Hand): Point[] {
  const n = dice(1), out: Point[] = [], shake = hand === 'calm' ? CALM : WOBBLE;
  for (let k = 0; k < count; k++) {
    let y = 0.05 * n();
    for (let i = 0; i < 25; i++) { const a = expert(y) + shake * n(); out.push({ y, a }); y = GROW * y + a + 0.03 * n(); }
  }
  return out;
}
/** The copy does what the demonstrator did in the seven most similar situations. */
export function copy(data: Point[], y: number) {
  const best: { d: number; a: number }[] = [];
  for (const p of data) {
    const d = Math.abs(p.y - y);
    if (best.length === 7 && d >= best[6].d) continue;
    let i = best.length;
    while (i > 0 && best[i - 1].d > d) i--;
    best.splice(i, 0, { d, a: p.a });
    if (best.length > 7) best.pop();
  }
  return best.reduce((s, p) => s + p.a, 0) / 7;
}
export function drive(data: Point[], seed: number) {
  const n = dice(seed), path = [0.05 * n()];
  while (path.length < 61 && Math.abs(path[path.length - 1]) <= 1) { const y = path[path.length - 1]; path.push(GROW * y + copy(data, y) + BUMP * n()); }
  return path;
}
/** The copy works, and the demonstrator says at each place what she would have done. */
export function correct(data: Point[], round: number) {
  const n = dice(77 + round), extra: Point[] = [];
  for (let i = 0; i < 5; i++) for (const y of drive(data, 2100 + 500 * round + i)) if (Math.abs(y) <= 1.2) extra.push({ y, a: expert(y) + CALM * n() });
  return [...data, ...extra];
}
export function result(count: number, hand: Hand, rounds: number) {
  let data = demonstrations(count, hand);
  const shown = data.length;
  for (let r = 0; r < rounds; r++) data = correct(data, r);
  const paths = Array.from({ length: 20 }, (_, i) => drive(data, 1000 + i));
  return { points: data.length, corrected: data.length - shown, reach: Math.max(...data.map((p) => Math.abs(p.y))), paths, stay: paths.filter((p) => Math.abs(p[p.length - 1]) <= 1).length };
}
