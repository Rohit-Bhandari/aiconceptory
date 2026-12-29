// Lesson 23.10: an app suggests five of eight walks and learns from what people do.
export const WALKS = [
  { name: 'Lake', liked: 0.3 },
  { name: 'Vineyard', liked: 0.28 },
  { name: 'Railway line', liked: 0.26 },
  { name: 'Castle hill', liked: 0.34 },
  { name: 'Mill stream', liked: 0.24 },
  { name: 'Quarry', liked: 0.2 },
  { name: 'Moor', liked: 0.38 },
  { name: 'Larch wood (new)', liked: 0.45 },
] as const;
export const SEEN = [1, 0.5, 0.3, 0.2, 0.1]; // how many people look at place 1 to 5
export const PEOPLE = 1000;
export const WEEKS = 26;
export const ENOUGH = 100; // so many looks before a walk is judged
export type Learn = 'count' | 'shown' | 'seen' | 'shuffled';

export function season(learn: Learn, shuffled: number, turns = false) {
  const n = WALKS.length;
  // two years in which the first five were always shown in this order
  const looks = WALKS.map((_, i) => (i < 5 ? 20000 * SEEN[i] : 0));
  const shown = WALKS.map((_, i) => (i < 5 ? 20000 : 0));
  const taken = WALKS.map((w, i) => looks[i] * w.liked);
  const rLooks = WALKS.map(() => 0);
  const rTaken = WALKS.map(() => 0);
  const each = SEEN.reduce((a, b) => a + b, 0) / n; // looks per walk and person if the list is shuffled
  let order: number[] = [];
  let week: number[] = [];
  for (let t = 0; t <= WEEKS; t++) {
    const score = WALKS.map((_, i) => {
      if (learn === 'shuffled') return rLooks[i] >= ENOUGH ? rTaken[i] / rLooks[i] : 0;
      if (learn === 'count') return taken[i];
      if (looks[i] < ENOUGH) return 0;
      return learn === 'shown' ? taken[i] / shown[i] : taken[i] / looks[i];
    });
    order = WALKS.map((_, i) => i).sort((a, b) => score[b] - score[a] || a - b);
    if (t === WEEKS) break;
    week = WALKS.map(() => 0);
    for (let i = 0; i < n; i++) {
      const place = order.indexOf(i);
      const eyes = turns && place < 3 ? (SEEN[0] + SEEN[1] + SEEN[2]) / 3 : SEEN[place]; // the best three take turns
      const normal = place < 5 ? PEOPLE * (1 - shuffled) * eyes : 0;
      const extra = PEOPLE * shuffled * each;
      looks[i] += normal + extra;
      shown[i] += (place < 5 ? PEOPLE * (1 - shuffled) : 0) + (PEOPLE * shuffled * 5) / n;
      rLooks[i] += extra;
      rTaken[i] += extra * WALKS[i].liked;
      week[i] = (normal + extra) * WALKS[i].liked;
      taken[i] += week[i];
    }
  }
  const total = week.reduce((a, b) => a + b, 0);
  return { order, week, total, busiest: Math.max(...week) / total, best: order.indexOf(n - 1) + 1 };
}
