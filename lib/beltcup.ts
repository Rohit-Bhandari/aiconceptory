/** A cup rides on a belt, and a hand follows it. Lengths in cm, times in seconds, one step = 10 ms. */
export const BELT = 12, START = 20, STEP = 0.01, FASTEST = 80, END = 1.8, GRIP = [0.9, 1.1] as const, OPENING = 1;
export type Setup = { gain: number; delay: number; joints: boolean; belt: boolean };

export function follow({ gain, delay, joints, belt }: Setup) {
  const steps = Math.round(END / STEP), late = Math.round(delay / 10);
  const cup = Array.from({ length: steps + 1 }, (_, i) => START + BELT * i * STEP);
  const hand = [0];
  for (let i = 0; i < steps; i++) {
    let speed = 0;
    if (i >= late) {
      // the camera shows the cup as it was; without a feeling for its own joints, the hand is also only known from the picture
      const target = cup[i - late] + (belt && joints ? (BELT * delay) / 1000 : 0);
      const own = joints ? hand[i] : hand[i - late];
      speed = Math.max(-FASTEST, Math.min(FASTEST, gain * (target - own) + (belt ? BELT : 0)));
    }
    hand.push(hand[i] + speed * STEP);
  }
  const gap = cup.map((c, i) => c - hand[i]);
  const grip = gap.slice(Math.round(GRIP[0] / STEP), Math.round(GRIP[1] / STEP) + 1);
  return { cup, hand, gap, worst: Math.max(...grip.map(Math.abs)), swing: Math.max(...grip) - Math.min(...grip), overshoot: Math.min(...gap) < -OPENING };
}
