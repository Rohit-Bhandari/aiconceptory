// Lesson 21.8: a server that collects requests before it calculates. One batch of n takes 4.5 + 0.5n ms.
export const RATES = [20, 150, 600];
export const SIZES = [1, 8, 32];
export const WAITS = [0, 5, 40];
const N = 3000;

function arrivals(rate: number): number[] {
  const out: number[] = [];
  let x = 12345;
  let t = 0;
  for (let i = 0; i < N; i++) {
    x = (x * 48271) % 2147483647;
    t += (-Math.log(x / 2147483647) * 1000) / rate;
    out.push(t);
  }
  return out;
}

export type Result = { mid: number; p99: number; busy: number };

export function serve(rate: number, size: number, wait: number): Result {
  const at = arrivals(rate);
  const took: number[] = [];
  let free = 0;
  let busy = 0;
  let i = 0;
  while (i < N) {
    // The batch starts when the card is free AND the tray is full or the first one has waited long enough.
    const full = i + size - 1 < N ? at[i + size - 1] : Infinity;
    const start = Math.max(free, at[i], Math.min(at[i] + wait, full));
    let n = 1;
    while (n < size && i + n < N && at[i + n] <= start) n++;
    const work = 4.5 + 0.5 * n;
    free = start + work;
    busy += work;
    for (let k = 0; k < n; k++) took.push(free - at[i + k]);
    i += n;
  }
  took.sort((a, b) => a - b);
  return { mid: took[N / 2], p99: took[N * 0.99], busy: busy / free };
}
