export type Rule = 'fifo' | 'wall' | 'requests' | 'work';
export const PLACES = 8;
const START = 60;
interface Job { at: number; team: number; length: number }

/** Four teams share eight places. At second 60, two of them hand in their work for the night. */
function arrivals(cut: boolean): Job[] {
  const j: Job[] = [];
  for (let t = 0; t < 600; t += 4) j.push({ at: t, team: 0, length: 1 });
  for (let t = 1; t < 600; t += 6) j.push({ at: t, team: 1, length: 4 });
  for (let i = 0; i < 500; i++) j.push({ at: START, team: 2, length: 2 });
  for (let i = 0; i < (cut ? 600 : 150); i++) j.push({ at: START, team: 3, length: cut ? 5 : 20 });
  return j.sort((a, b) => a.at - b.at || a.team - b.team);
}

export function simulate(rule: Rule, cut: boolean) {
  const jobs = arrivals(cut);
  const queue: Job[][] = [[], [], [], []];
  const until = new Array<number>(PLACES).fill(0);
  const waits: number[][] = [[], [], [], []];
  const end = [0, 0, 0, 0];
  const got = [0, 0, 0, 0]; // seconds of work, or number of requests, depending on the rule
  let next = 0;
  let busy = 0;
  for (let t = 0; next < jobs.length || queue.some((q) => q.length); t++) {
    for (; next < jobs.length && jobs[next].at <= t; next++) {
      const { team } = jobs[next];
      if (!queue[team].length) {
        // whoever was away does not get credit for it
        const others = queue.map((q, i) => (q.length ? got[i] : Infinity));
        const least = Math.min(...others);
        if (least !== Infinity) got[team] = Math.max(got[team], least);
      }
      queue[team].push(jobs[next]);
    }
    for (let p = 0; p < PLACES; p++) {
      if (until[p] > t) continue;
      let best = -1;
      for (let i = 0; i < 4; i++) {
        if (!queue[i].length || (rule === 'wall' && i !== p >> 1)) continue;
        if (best < 0) { best = i; continue; }
        const less = rule === 'fifo' ? queue[i][0].at < queue[best][0].at : got[i] < got[best];
        if (less) best = i;
      }
      if (best < 0) continue;
      const job = queue[best].shift()!;
      waits[best].push(t - job.at);
      got[best] += rule === 'requests' ? 1 : job.length;
      until[p] = t + job.length;
      end[best] = Math.max(end[best], until[p]);
      busy += Math.max(0, Math.min(300, until[p]) - Math.max(START, t));
    }
  }
  const slow = (w: number[]) => [...w].sort((a, b) => a - b)[Math.ceil((95 * w.length) / 100) - 1];
  return { gate: slow(waits[0]), chat: slow(waits[1]), translation: end[2] - START, finance: end[3] - START, busy: busy / PLACES / 240 };
}
