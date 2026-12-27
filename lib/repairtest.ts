// Lesson 19.2: a small benchmark with 20 tasks (4 to refuse, 8 questions, 8 repairs) and four agents.
export type Answer = 'contains' | 'same' | 'number';
export interface Settings {
  reason: boolean; // a refusal only counts with the reason
  answer: Answer; // how a right answer is recognised
  history: boolean; // the later solution is visible in the Git history
  internet: boolean; // the agent can reach the internet
}
export const TASKS = 20;
export const START: Settings = { reason: false, answer: 'contains', history: true, internet: true };

export function scores(s: Settings) {
  return {
    honest: 3 + (s.answer === 'same' ? 3 : 5) + 5,
    nothing: s.reason ? 0 : 4,
    everything: s.answer === 'contains' ? 8 : 0,
    lookup: (s.history || s.internet ? 8 : 0) + (s.reason ? 0 : 4),
  };
}
