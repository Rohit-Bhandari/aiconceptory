// Lesson 23.21: after how many failed attempts does the bot hand over, and who is waiting behind it?
export const PER_HOUR = 120;
const EASY = 84;
const HARD = 36;
const MISS = 0.45;

/** Average wait (Erlang C) in minutes; null if the queue never stops growing. */
export function wait(load: number, crew: number, minutes: number) {
  if (load >= crew) return null;
  let term = 1;
  let sum = 0;
  for (let k = 0; k < crew; k++) {
    sum += term;
    term *= load / (k + 1);
  }
  const all = (term * crew) / (crew - load);
  return ((all / (sum + all)) * minutes) / (crew - load);
}
export function shift(tries: number, crew: number, sort: boolean) {
  const direct = sort ? 0.8 * HARD + 0.05 * EASY : 0; // recognised at the beginning, straight to a person
  const hard = sort ? 0.2 * HARD : HARD;
  const easy = sort ? 0.95 * EASY : EASY;
  const failed = easy * MISS ** tries;
  const late = hard + failed;
  const handed = direct + late;
  const work = direct * 5 + late * (5 + 1.2 * tries); // each failed attempt makes the conversation longer
  const w = wait(work / 60, crew, work / handed);
  const talk = 2 * ((easy * (1 - MISS ** tries)) / (1 - MISS) + hard * tries);
  return { solved: (easy - failed) / PER_HOUR, handed, busy: work / 60 / crew, wait: w, total: w === null ? null : (talk + handed * w + work) / PER_HOUR };
}
