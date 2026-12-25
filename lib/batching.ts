export interface Schedule {
  /** One row per place in the batch, one entry per step: the request that writes a token, or null. */
  rows: (number | null)[][];
  steps: number;
  /** Step after which each request is finished. */
  finished: number[];
}

/** lengths[i]: tokens that request i will write. All requests wait from the start, in order. */
export function schedule(lengths: number[], places: number, continuous: boolean): Schedule {
  const left = [...lengths];
  const finished = lengths.map(() => 0);
  const rows: (number | null)[][] = Array.from({ length: places }, () => []);
  const now: (number | null)[] = Array(places).fill(null);
  let next = 0;
  let step = 0;
  while (left.some((n) => n > 0)) {
    if (continuous || now.every((r) => r === null || left[r] === 0)) {
      for (let p = 0; p < places; p++) if (now[p] === null || left[now[p]!] === 0) now[p] = next < lengths.length ? next++ : null;
    }
    step++;
    for (let p = 0; p < places; p++) {
      const r = now[p];
      const busy = r !== null && left[r] > 0;
      rows[p].push(busy ? r : null);
      if (busy && --left[r!] === 0) finished[r!] = step;
    }
  }
  return { rows, steps: step, finished };
}
