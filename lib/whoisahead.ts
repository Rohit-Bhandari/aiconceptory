// Lesson 18.7: eight rows of Terminal-Bench 4.1 (tbench.ai), read on 27 December 2026.
export interface Entry {
  model: string;
  agent: string;
  solved: number; // percent
  pm: number; // half width of the 95% interval
  cost: number; // whole run, thousand dollars
}
export const ENTRIES: Entry[] = [
  { model: 'Copilot Fusion', agent: 'GitHub Copilot', solved: 71.2, pm: 2.9, cost: 2.0 },
  { model: 'Opus 5.6', agent: 'Claude Code', solved: 70.3, pm: 2.3, cost: 3.7 },
  { model: 'Sonnet 5.6', agent: 'Claude Code', solved: 69.4, pm: 2.7, cost: 1.7 },
  { model: 'GPT-6.3 Astra', agent: 'Codex', solved: 68.2, pm: 2.1, cost: 1.7 },
  { model: 'Gemini 4 Carbon', agent: 'Antigravity', solved: 64.5, pm: 3.2, cost: 1.4 },
  { model: 'GPT-6.2 Sol', agent: 'Codex', solved: 61.5, pm: 2.8, cost: 0.3 },
  { model: 'Gemini Helium', agent: 'Antigravity', solved: 60.6, pm: 3.4, cost: 0.7 },
  { model: 'DeepSeek V4.1 Flash', agent: 'Claude Code', solved: 57.0, pm: 3.6, cost: 0.1 },
];

/** Difference a - b with the 95% range of a difference between two independent measurements. */
export function compare(a: Entry, b: Entry) {
  const gap = a.solved - b.solved;
  const range = Math.sqrt(a.pm ** 2 + b.pm ** 2);
  return { gap, range, clear: Math.abs(gap) > range, costs: a.cost / b.cost };
}
