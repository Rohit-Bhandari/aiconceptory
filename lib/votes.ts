export interface Vote {
  value: number;
  count: number;
}

/** Most frequent first. Unreadable answers (null) do not vote. Equal counts keep the order of appearance. */
export function countVotes(answers: (number | null)[]): Vote[] {
  const counts = new Map<number, number>();
  for (const a of answers) if (a !== null) counts.set(a, (counts.get(a) ?? 0) + 1);
  return [...counts].map(([value, count]) => ({ value, count })).sort((a, b) => b.count - a.count);
}
