// Lesson 21.9: how long until a worse model is noticed, and how many people pay for it?
export const SHARES = [0.01, 0.05, 0.25, 0.5];
export const OLD = 0.02;
export const PER_HOUR = 10_000;
export const REACTION = 10 / 60; // hours from the alarm until everybody is back on the old one
export const FAULTS = [
  { id: 'broken', p: 0.2, label: 'Broken: 20% wrong instead of 2%' },
  { id: 'worse', p: 0.03, label: 'Worse: 3% instead of 2%' },
  { id: 'slightly', p: 0.023, label: 'Slightly worse: 2.3% instead of 2%' },
];
const Z_ALPHA = 1.959963984540054;
const Z_POWER = 0.8416212335729143;

/** People needed in the small group until the difference is found in 80% of the cases. */
export function needed(p: number, share: number): number {
  const k = (1 - share) / share;
  const both = (p + k * OLD) / (1 + k);
  const top = Z_ALPHA * Math.sqrt(both * (1 - both) * (1 + 1 / k)) + Z_POWER * Math.sqrt(p * (1 - p) + (OLD * (1 - OLD)) / k);
  return Math.ceil((top / (p - OLD)) ** 2);
}
export const hours = (p: number, share: number) => needed(p, share) / (share * PER_HOUR);
export const harmed = (p: number, share: number) => (p - OLD) * share * PER_HOUR * (hours(p, share) + REACTION);
