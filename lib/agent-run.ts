export type Round = { tool: string; lookup: string; facts: string[]; tokens: number };
export type Ending = { text: string; ok: boolean; tokens: number };
export type AgentCase = { name: string; question: string; expected: string; rounds: Round[]; done: number; endings: Ending[]; single: Ending };

/** What happens if at most `allowed` rounds are permitted: the rounds that run, the answer after them, and all tokens read and written. */
export function limited(run: AgentCase, allowed: number) {
  const rounds = run.rounds.slice(0, allowed);
  const ending = run.endings[rounds.length - 1];
  const stopped = run.rounds.length >= allowed;
  // `done` is the call in which the model says that it knows enough. It is not needed if the limit is reached first.
  return { rounds, ending, stopped, tokens: rounds.reduce((s, r) => s + r.tokens, 0) + (stopped ? 0 : run.done) + ending.tokens };
}
