// Lesson 22.3: 1,000 people ask in the same second, the provider manages 150 per second. How should those who were refused try again?
export type Policy = 'once' | 'fixed' | 'double' | 'random';
export const PEOPLE = 1000;
export const CAPACITY = 150;
export const SECONDS = 40; // shown

/** Waiting times in seconds before the next try, each with its share. `tried` = tries so far (1 = the first one failed). */
export function waits(policy: Policy, tried: number): { after: number; share: number }[] {
  if (policy === 'once') return [{ after: 1, share: 1 }];
  if (policy === 'fixed') return [{ after: 5, share: 1 }];
  if (policy === 'double') return [{ after: 2 ** tried, share: 1 }];
  const longest = 2 ** (tried + 1);
  return Array.from({ length: longest }, (_, i) => ({ after: i + 1, share: 1 / longest }));
}

/** Expected numbers, no dice: who is refused is spread evenly over everybody who asked in that second. */
export function wave(policy: Policy, tries: number, second = 0): { load: number[]; lost: number; calls: number; last: number } {
  const size = 200;
  const asking = Array.from({ length: tries }, () => new Array<number>(size).fill(0));
  asking[0][0] = PEOPLE;
  const load: number[] = [];
  let lost = 0;
  let calls = 0;
  let last = 0;
  for (let t = 0; t < size / 2; t++) {
    const total = asking.reduce((s, a) => s + a[t], 0);
    load.push(total);
    if (total < 1e-9) continue;
    calls += total;
    last = t;
    const refused = Math.max(0, 1 - (CAPACITY + second) / total);
    asking.forEach((a, i) => {
      const again = a[t] * refused;
      if (i === tries - 1) lost += again;
      else for (const w of waits(policy, i + 1)) asking[i + 1][t + w.after] += again * w.share;
    });
  }
  return { load: load.slice(0, SECONDS), lost, calls, last };
}
