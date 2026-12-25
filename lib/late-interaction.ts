export type LatePassage = { words: string[]; similar: number[][]; scores: { single: number; late: number; small: number; large: number } };
export type LateCase = { question: string; words: string[]; passages: [LatePassage, LatePassage] };

/** For each question word: the passage word with the highest similarity (the "max" of MaxSim). */
export function bestMatches(similar: number[][]): { word: number; value: number }[] {
  return similar.map((row) => {
    const value = Math.max(...row);
    return { word: row.indexOf(value), value };
  });
}
