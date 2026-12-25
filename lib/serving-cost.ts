/** Example prices and speeds. They change often: the point is how the parts add up. */
export const EXAMPLE = {
  priceRead: 1, // per million tokens
  priceWritten: 5,
  cacheDiscount: 0.1, // tokens from the cache cost a tenth
  gpuPerHour: 4,
  readSpeed: 10_000, // tokens per second and GPU, many texts at once
  writeSpeed: 1_000,
  peak: 3, // the busiest hour has three times the average traffic
  target: 0.7, // plan for 70% load
  minGpus: 2, // one may fail
};

export interface Workload {
  read: number;
  written: number;
  cached: number;
  perDay: number;
}

export function providerPrice({ read, written, cached }: Workload): { read: number; written: number; total: number } {
  const r = (read * (1 - cached) + read * cached * EXAMPLE.cacheDiscount) * (EXAMPLE.priceRead / 1e6);
  const w = written * (EXAMPLE.priceWritten / 1e6);
  return { read: r, written: w, total: r + w };
}

export function ownServers({ read, written, cached, perDay }: Workload): { gpus: number; perMonth: number; busy: number } {
  const seconds = (read * (1 - cached)) / EXAMPLE.readSpeed + written / EXAMPLE.writeSpeed;
  const average = (perDay / 86_400) * seconds; // GPUs that are busy on average
  const gpus = Math.max(EXAMPLE.minGpus, Math.ceil((average * EXAMPLE.peak) / EXAMPLE.target));
  return { gpus, perMonth: gpus * EXAMPLE.gpuPerHour * 24 * 30, busy: average / gpus };
}
