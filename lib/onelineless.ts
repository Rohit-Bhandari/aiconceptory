// Lesson 22.4: five lines in a prompt, two exams. Which line does the damage? Invented numbers, as whole tenths of a point.
export const LINES = [
  { id: 'role', text: 'You help guests of our campsites.' },
  { id: 'source', text: 'Answer only from the texts below.' },
  { id: 'short', text: 'Answer in at most 25 words.' },
  { id: 'list', text: 'Before you answer, check each condition in the text.' },
  { id: 'polite', text: 'Be friendly.' },
] as const;
export type LineId = (typeof LINES)[number]['id'];
export type Exam = 'small' | 'broad';

const BASE = 800;
const WORTH: Record<Exam, Partial<Record<LineId, number>>> = {
  small: { source: 120, list: 20 }, // 40 simple questions: "When does the pool open?"
  broad: { source: 70, list: 60 }, // 300 questions, also with several conditions
};
const TOGETHER: Record<Exam, number> = { small: 0, broad: -60 }; // "short" leaves no room for checking

/** Share of good answers in percent. */
export function score(lines: readonly LineId[], exam: Exam): number {
  let s = BASE;
  for (const l of lines) s += WORTH[exam][l] ?? 0;
  if (lines.includes('short') && lines.includes('list')) s += TOGETHER[exam];
  return s / 10;
}
