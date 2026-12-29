// Lesson 23.11: a camera looks for batteries on a conveyor belt. Two lines: from where on a person looks, from where on the belt stops.
export const PER_HOUR = 36000; // objects
export const MISSED = 500; // euros on average for a battery that gets through
export const STOP = 60; // euros for stopping the belt
export const LOOK = 0.5; // euros for a look at a picture
export const CATCH = 0.95; // share of the batteries that the person recognises
export const CAN_CHECK = 800; // pictures per hour
const D = 4; // how far apart batteries and other things are for the model
export type Belief = 'training' | 'year' | 'month';
export const NORMAL = 1 / 2000;
export const JANUARY = 1 / 400;

function cdf(x: number) {
  // Marsaglia's series, exact to about 15 digits for the values that we need
  if (x < -8) return 0;
  if (x > 8) return 1;
  let sum = x;
  let term = x;
  for (let i = 3; Math.abs(term) > 1e-17 * Math.abs(sum) && i < 400; i += 2) {
    term = (term * x * x) / i;
    sum += term;
  }
  return 0.5 + sum * Math.exp(-(x * x) / 2 - 0.91893853320467274178);
}
const logit = (p: number) => Math.log(p / (1 - p));

export function shift(look: number, stop: number, january: boolean, belief: Belief) {
  const share = january ? JANUARY : NORMAL;
  const prior = belief === 'training' ? 0.5 : belief === 'year' ? NORMAL : share;
  const at = (p: number) => (p >= 1 ? 9 + D : (logit(p) - logit(prior) + (D * D) / 2) / D);
  const zLook = at(look);
  const zStop = Math.max(at(stop), zLook);
  const batteries = PER_HOUR * share;
  const others = PER_HOUR - batteries;
  const hit = (z: number) => 1 - cdf(z - D);
  const wrong = (z: number) => 1 - cdf(z);
  const falseStops = others * wrong(zStop);
  const checksBattery = batteries * (hit(zLook) - hit(zStop));
  const checks = checksBattery + others * (wrong(zLook) - wrong(zStop));
  const seen = checks > CAN_CHECK ? CAN_CHECK / checks : 1;
  const found = checksBattery * seen * CATCH;
  const direct = batteries * hit(zStop);
  const missed = batteries - direct - found;
  const stops = direct + falseStops + found;
  return { checks, seen, missed, stops, falseStops, cost: missed * MISSED + stops * STOP + checks * seen * LOOK };
}
