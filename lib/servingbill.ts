// Lesson 21.13: four ways of serving a model on SageMaker AI, with the prices for US East in December 2026.
export type Way = 'realtime' | 'serverless' | 'batch' | 'async';
export type Job = { perDay: number; seconds: number; megabytes: number; wait: 'now' | 'minutes' | 'morning' };

const HOUR = 0.23; // dollars for one ml.m5.xlarge
const SERVERLESS = 0.00008; // dollars per second with 4 GB of memory
const AT_ONCE = 4; // requests that one server works on at the same time
const DAYS = 30;
const LIMIT: Record<Way, number> = { realtime: 25, serverless: 4, batch: 100, async: 1000 }; // megabytes per request
export const WAYS: Way[] = ['realtime', 'serverless', 'batch', 'async'];

export function problem(way: Way, job: Job): string | null {
  if (job.megabytes > LIMIT[way]) return `at most ${LIMIT[way]} MB`;
  if (way === 'batch' && job.wait !== 'morning') return 'comes too late';
  if (way === 'async' && job.wait === 'now') return 'not at once';
  return null;
}

/** Dollars per month. A server that is always on is planned for half load, so that peaks fit in. */
export function dollars(way: Way, job: Job): number {
  const work = job.perDay * job.seconds;
  if (way === 'serverless') return work * SERVERLESS * DAYS;
  if (way === 'realtime') return Math.max(1, Math.ceil(work / 86400 / AT_ONCE / 0.5)) * HOUR * 24 * DAYS;
  return (work / AT_ONCE / 3600) * HOUR * DAYS;
}

export const best = (job: Job): Way => WAYS.filter((w) => !problem(w, job)).reduce((a, b) => (dollars(b, job) < dollars(a, job) ? b : a));
