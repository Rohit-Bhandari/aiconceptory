// Lesson 15.5: a second look at 100 answers. Who is repaired, and who is broken?
export type Mode = 'always' | 'test';

const round = (x: number) => Math.floor(x + 0.5);

/** All inputs in percent. `test`: only answers that failed a real test are changed. */
export function secondLook(right: number, repair: number, harm: number, mode: Mode) {
  const repaired = round(((100 - right) * repair) / 100);
  const broken = mode === 'test' ? 0 : round((right * harm) / 100);
  return { repaired, broken, after: right + repaired - broken };
}
