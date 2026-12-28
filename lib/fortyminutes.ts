// Lesson 23.1: what a time plan is worth. Weights follow a published rubric (thita.ai, 2026), the minutes needed are an estimate for teaching.
export type Phase = 'goal' | 'data' | 'model' | 'evaluation' | 'operation';
export type Plan = Record<Phase, number>;
export const TOTAL = 40; // 45 minutes, minus greeting and your own questions at the end
/** Minutes needed for 2, 3 and 4 points. */
export const NEEDS: Record<Phase, [number, number, number]> = { goal: [2, 5, 8], data: [3, 6, 9], model: [3, 6, 11], evaluation: [2, 5, 8], operation: [1, 3, 6] };
export const WEIGHT: Record<Phase | 'talk', number> = { goal: 20, data: 20, model: 15, evaluation: 20, operation: 10, talk: 15 };

export const points = (phase: Phase, minutes: number) => 1 + NEEDS[phase].filter((n) => minutes >= n).length;

export function score(plan: Plan) {
  const used = (Object.keys(NEEDS) as Phase[]).reduce((s, p) => s + plan[p], 0);
  const free = TOTAL - used; // what is left for the interviewer's questions
  const talk = free >= 10 ? 4 : free >= 5 ? 3 : free >= 0 ? 2 : 1;
  const marks = { goal: points('goal', plan.goal), data: points('data', plan.data), model: points('model', plan.model), evaluation: points('evaluation', plan.evaluation), operation: points('operation', plan.operation), talk };
  const sum = (Object.keys(marks) as (keyof typeof marks)[]).reduce((s, k) => s + marks[k] * WEIGHT[k], 0);
  return { used, free, marks, total: sum / 100 };
}
