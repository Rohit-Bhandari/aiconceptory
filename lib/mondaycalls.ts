// Lesson 23.29: Monday, eight o'clock. Are there enough places for the calls, and are they there in time?
export const MINUTES = 60;
export const LENGTH = 3.5; // minutes per call
export const arrivals = (t: number) => 12 + 48 * Math.exp(-t / 12);
/** warm: places ready at 8:00; delay: minutes until an ordered place is ready; cap: the most calls the contract allows. */
export function morning(warm: number, delay: number, cap: number) {
  const steps = 6, dt = 1 / steps; // ten seconds each
  let ready = Math.min(warm, cap), active = 0, waiting = 0, left = 0, calls = 0, waited = 0, peak = 0, paid = 0;
  const orders: [number, number][] = [], line: { active: number; ready: number }[] = [];
  let ordered = ready;
  for (let i = 0; i < MINUTES * steps; i++) {
    const t = i * dt;
    while (orders.length && orders[0][0] <= t + 1e-9) ready += orders.shift()![1];
    const come = arrivals(t) * dt;
    calls += come;
    active -= (active / LENGTH) * dt;
    const gone = waiting * dt; // whoever waits gives up after a minute on average
    waiting -= gone; left += gone;
    const start = Math.min(waiting + come, Math.max(0, ready - active));
    waited += Math.max(0, come - Math.max(0, start - waiting));
    waiting = waiting + come - start; active += start;
    const want = Math.min(cap, Math.ceil((active + waiting) * 1.3));
    if (want > ordered) { orders.push([t + delay, want - ordered]); ordered = want; }
    peak = Math.max(peak, active); paid += ready * dt;
    if (i % steps === 0) line.push({ active, ready });
  }
  return { calls, left, waited, peak, idle: 1 - line.reduce((s, x) => s + x.active, 0) / line.reduce((s, x) => s + x.ready, 0), paid, line };
}
