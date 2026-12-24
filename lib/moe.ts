/** Top-k routing with a fixed number of places per expert. Tokens arrive in order, and a full expert turns later ones away. */
export interface Routing {
  /** For each token, the chosen experts, best first. */
  chosen: number[][];
  /** Same shape as `chosen`: whether that expert still had a place. */
  kept: boolean[][];
  load: number[];
  dropped: number;
  /** Places per expert, or 0 when there is no limit. */
  room: number;
}

export function route(scores: number[][], preference: number[], k: number, skew: number, capacity: number): Routing {
  const experts = preference.length;
  const room = capacity > 0 ? Math.max(1, Math.ceil((capacity * scores.length * k) / experts - 1e-9)) : 0;
  const load = new Array<number>(experts).fill(0);
  let dropped = 0;
  const chosen: number[][] = [];
  const kept: boolean[][] = [];
  for (const row of scores) {
    const s = row.map((x, e) => x + skew * preference[e]);
    const top = s.map((_, e) => e).sort((a, b) => s[b] - s[a] || a - b).slice(0, k);
    chosen.push(top);
    kept.push(
      top.map((e) => {
        const ok = room === 0 || load[e] < room;
        if (ok) load[e]++;
        else dropped++;
        return ok;
      }),
    );
  }
  return { chosen, kept, load, dropped, room };
}
