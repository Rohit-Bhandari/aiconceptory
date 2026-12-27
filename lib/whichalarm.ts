// Lesson 21.10: a model says "worth repairing" if a washing machine is younger than 8 years. What changes, and who notices?
export type Case = { id: string; label: string; mean: number; sd: number; limit: number; zeros: number };
export const CASES: Case[] = [
  { id: 'nothing', label: 'Nothing', mean: 8, sd: 3, limit: 8, zeros: 0 },
  { id: 'older', label: 'Much older machines are brought in', mean: 12, sd: 3, limit: 8, zeros: 0 },
  { id: 'middle', label: 'Hardly any new or very old ones, only middle-aged', mean: 8, sd: 1.2, limit: 8, zeros: 0 },
  { id: 'rule', label: 'Spare parts get cheaper: worth it up to 11 years', mean: 8, sd: 3, limit: 11, zeros: 0 },
  { id: 'broken', label: 'A form is broken: 30% arrive with age 0', mean: 8, sd: 3, limit: 8, zeros: 0.3 },
];
const TRAIN = { mean: 8, sd: 3 };
const CUT = 8;
const STEP = 0.01;

const density = (x: number, m: number, s: number) => Math.exp(-0.5 * ((x - m) / s) ** 2) / (s * Math.sqrt(2 * Math.PI));
/** Sum over a fine grid; the cells are centred, and the cut lies between two cells. */
function area(from: number, to: number, f: (x: number) => number): number {
  const n = Math.round((to - from) / STEP);
  let sum = 0;
  for (let i = 0; i < n; i++) sum += f(from + (i + 0.5) * STEP);
  return sum * STEP;
}
// Borders of ten equally large age groups in the training data
const Z = [-1.2815515655, -0.8416212336, -0.5244005127, -0.2533471031, 0, 0.2533471031, 0.5244005127, 0.8416212336, 1.2815515655];
const EDGES = Z.map((z) => TRAIN.mean + TRAIN.sd * z);

export type Seen = { psi: number; says: number; right: number };

export function look({ mean, sd, limit, zeros }: Case): Seen {
  const share = Array(10).fill(0);
  let yes = 0;
  let right = 0;
  area(mean - 9 * sd, mean + 9 * sd, (age) => {
    const p = density(age, mean, sd) * STEP;
    const worth = 1 / (1 + Math.exp(0.9 * (age - limit)));
    let group = 0;
    while (group < 9 && age > EDGES[group]) group++;
    share[group] += p * (1 - zeros);
    share[0] += p * zeros;
    const saysYes = age < CUT;
    yes += p * ((1 - zeros) * (saysYes ? 1 : 0) + zeros);
    right += p * ((1 - zeros) * (saysYes ? worth : 1 - worth) + zeros * worth);
    return 0;
  });
  const psi = share.reduce((s, q) => s + (Math.max(q, 1e-4) - 0.1) * Math.log(Math.max(q, 1e-4) / 0.1), 0);
  return { psi, says: yes, right };
}
