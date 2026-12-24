/** -log(sigmoid(beta * margin)); margin is how much more the model has moved towards the chosen answer. */
export function dpoLoss(chosen: number, rejected: number, beta = 0.1): number {
  const z = beta * (chosen - rejected);
  return z > 0 ? Math.log1p(Math.exp(-z)) : -z + Math.log1p(Math.exp(z));
}

/** GRPO advantage: distance from the group average, in standard deviations (sample estimate, as in TRL). */
export function groupAdvantages(rewards: number[]): number[] {
  const mean = rewards.reduce((a, b) => a + b, 0) / rewards.length;
  const std = Math.sqrt(rewards.reduce((a, r) => a + (r - mean) ** 2, 0) / (rewards.length - 1));
  return rewards.map((r) => (r - mean) / (std + 1e-4));
}
