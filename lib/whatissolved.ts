// Lesson 19.7: two support bots, 1,000 requests each. What does "solved" mean?
export const ENDS = ['good', 'wrong', 'gaveUp', 'backInWeek', 'backAtOnce', 'person'] as const;
export type End = (typeof ENDS)[number];
export type Bot = Record<End, number>;

export const BOTS: Record<'A' | 'B', Bot> = {
  A: { good: 460, wrong: 60, gaveUp: 130, backInWeek: 80, backAtOnce: 90, person: 180 },
  B: { good: 560, wrong: 10, gaveUp: 40, backInWeek: 30, backAtOnce: 30, person: 330 },
};

/** Each definition is stricter than the one before: it no longer counts one more kind of ending. */
export const MEANINGS: { label: string; not: End[] }[] = [
  { label: 'No person was needed', not: ['person'] },
  { label: '… and nobody came back within 30 minutes', not: ['person', 'backAtOnce'] },
  { label: '… and nobody came back within 7 days', not: ['person', 'backAtOnce', 'backInWeek'] },
  { label: '… and the customer did not simply give up', not: ['person', 'backAtOnce', 'backInWeek', 'gaveUp'] },
  { label: '… and it is really right in the system', not: ['person', 'backAtOnce', 'backInWeek', 'gaveUp', 'wrong'] },
];

export const solved = (bot: Bot, meaning: number) =>
  ENDS.filter((e) => !MEANINGS[meaning].not.includes(e)).reduce((n, e) => n + bot[e], 0);
