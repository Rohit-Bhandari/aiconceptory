// Lesson 22.9: one working day for an invented service with cards of its own, minute by minute.
export type Rule = 'always' | 'queue' | 'ahead';
export type Startup = 0 | 1 | 8;
export const PER_CARD = 20; // questions per minute that one card answers in time
export const PRICE = 2.5; // euros per card and hour
export const MOST = 6;

/** Questions that arrive in this minute of the day. At night, one every 40 minutes. */
const POINTS: [number, number][] = [[420, 0], [525, 10], [540, 30], [550, 95], [660, 70], [720, 28], [780, 28], [840, 60], [960, 50], [1140, 0]];
export const arrivals = (m: number) => (isNight(m) ? (m % 40 === 0 ? 1 : 0) : expected(m));
const isNight = (m: number) => m < 420 || m >= 1140;

/** What one can know beforehand: the usual course of the day, but not the single questions at night. */
export function expected(m: number): number {
  if (isNight(m)) return 0;
  const i = POINTS.findIndex(([at]) => at > m);
  const [a, x] = POINTS[i - 1];
  const [b, y] = POINTS[i];
  return Math.floor(x + ((y - x) * (m - a)) / (b - a));
}

export type Day = { cards: number[]; wait: number[]; hours: number; euros: number; slow: number; slowAtNight: number; longest: number; asked: number };

export function day(rule: Rule, startup: Startup, least: 0 | 1): Day {
  const queue: { at: number; n: number }[] = [];
  const cards: number[] = [];
  const wait: number[] = [];
  const starting: number[] = []; // minutes at which ordered cards are ready
  let on = rule === 'always' ? 5 : least;
  let calm = 0;
  let hours = 0;
  let slow = 0;
  let slowAtNight = 0;
  let longest = 0;
  let asked = 0;
  for (let m = 0; m < 1440; m++) {
    while (starting.length && starting[0] <= m) {
      starting.shift();
      on++;
    }
    const n = arrivals(m);
    asked += n;
    if (n) queue.push({ at: m, n });
    const waiting = queue.reduce((s, q) => s + q.n, 0);
    if (rule !== 'always') {
      let want = Math.ceil(waiting / PER_CARD);
      if (rule === 'ahead') {
        let peak = 0;
        for (let k = 0; k <= startup + 5; k++) peak = Math.max(peak, expected(m + k));
        want = Math.max(want, Math.ceil((peak * 1.2) / PER_CARD));
      }
      want = Math.min(MOST, Math.max(least, want));
      for (let have = on + starting.length; have < want; have++) starting.push(m + startup);
      while (starting.length && starting[0] <= m) {
        starting.shift();
        on++;
      }
      calm = want < on ? calm + 1 : 0;
      if (calm >= 10) {
        on--;
        calm = 0;
      }
    }
    let room = on * PER_CARD;
    while (room > 0 && queue.length) {
      const q = queue[0];
      const take = Math.min(room, q.n);
      const w = m - q.at;
      if (w >= 1) {
        slow += take;
        if (isNight(q.at)) slowAtNight += take;
      }
      longest = Math.max(longest, w);
      q.n -= take;
      room -= take;
      if (!q.n) queue.shift();
    }
    hours += (on + starting.length) / 60;
    cards.push(on);
    wait.push(queue.length ? m - queue[0].at + 1 : 0);
  }
  return { cards, wait, hours, euros: hours * PRICE, slow, slowAtNight, longest, asked };
}
