// Exact Shapley values by enumerating every coalition of features (fine for a
// handful of features). A coalition's value is the model's average output when the
// features in the coalition keep the explained row's values and the others are
// filled in from each background row in turn (the "interventional" definition
// used by the shap library's Exact and Independent maskers).

export type Model = (x: number[]) => number;

export function coalitionValue(model: Model, x: number[], background: number[][], inS: boolean[]): number {
  let total = 0;
  for (const z of background) total += model(x.map((v, j) => (inS[j] ? v : z[j])));
  return total / background.length;
}

function factorial(n: number): number {
  let f = 1;
  for (let k = 2; k <= n; k++) f *= k;
  return f;
}

export type Coalition = { members: number[]; value: number };

export type ShapleyResult = {
  base: number; // value of the empty coalition: the average prediction over the background
  prediction: number; // value of the full coalition: the model's output for x
  values: number[]; // one Shapley value per feature; they add up to prediction − base
  coalitions: Coalition[]; // every coalition, smallest first
};

export function shapley(model: Model, x: number[], background: number[][]): ShapleyResult {
  const m = x.length;
  const v = new Map<number, number>();
  for (let mask = 0; mask < 1 << m; mask++) {
    const inS = x.map((_, j) => ((mask >> j) & 1) === 1);
    v.set(mask, coalitionValue(model, x, background, inS));
  }
  const values = x.map((_, i) => {
    let phi = 0;
    for (let mask = 0; mask < 1 << m; mask++) {
      if ((mask >> i) & 1) continue;
      const size = popcount(mask);
      const weight = (factorial(size) * factorial(m - size - 1)) / factorial(m);
      phi += weight * (v.get(mask | (1 << i))! - v.get(mask)!);
    }
    return phi;
  });
  const coalitions = [...v.entries()]
    .map(([mask, value]) => ({ members: x.map((_, j) => j).filter((j) => (mask >> j) & 1), value }))
    .sort((a, b) => a.members.length - b.members.length || a.members.join().localeCompare(b.members.join()));
  return { base: v.get(0)!, prediction: v.get((1 << m) - 1)!, values, coalitions };
}

// The steps behind one feature's Shapley value: for each coalition S without feature i,
// the change from adding i, and the weight |S|! (M − |S| − 1)! / M! that change gets.
export function shapleySteps(model: Model, x: number[], background: number[][], i: number) {
  const m = x.length;
  const steps: { without: number[]; before: number; after: number; weight: number }[] = [];
  for (let mask = 0; mask < 1 << m; mask++) {
    if ((mask >> i) & 1) continue;
    const inS = x.map((_, j) => ((mask >> j) & 1) === 1);
    const before = coalitionValue(model, x, background, inS);
    inS[i] = true;
    const after = coalitionValue(model, x, background, inS);
    const size = popcount(mask);
    steps.push({
      without: x.map((_, j) => j).filter((j) => (mask >> j) & 1),
      before,
      after,
      weight: (factorial(size) * factorial(m - size - 1)) / factorial(m),
    });
  }
  return steps.sort((a, b) => a.without.length - b.without.length);
}

function popcount(n: number): number {
  let c = 0;
  while (n) {
    c += n & 1;
    n >>= 1;
  }
  return c;
}

// The small churn-risk model used in lesson 3.6. Features: [logins in the last 30
// days, tenure in months, support tickets in the last 30 days]. Output: churn risk in %.
export const SHAP_FEATURES = ['Logins (30 days)', 'Tenure (months)', 'Support tickets'];

export const churnRisk: Model = ([logins, tenure, tickets]) =>
  8 + (logins < 5 ? 30 : 0) + (tickets >= 3 ? 12 : 0) + (logins < 5 && tenure < 12 ? 20 : 0);

// Eight background customers. The base value is the model's average over them: 21%.
export const SHAP_BACKGROUND: number[][] = [
  [22, 30, 0],
  [15, 6, 1],
  [3, 40, 0],
  [9, 18, 4],
  [2, 4, 3],
  [30, 12, 0],
  [12, 3, 0],
  [6, 24, 2],
];
