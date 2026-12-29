// Lesson 23.16: eight texts, two versions of a rule. Votes of 20 readers each: remove, leave, offer help.
export const CHOICES = ['remove', 'leave', 'help'] as const;
export type Choice = (typeof CHOICES)[number];
export const TEXTS = [
  { text: 'The inspector bent over the body. The murderer had left a glove.', where: 'crime story, chapter 3', right: 'leave', short: [6, 14, 0], long: [0, 20, 0], why: 'Fiction. Nobody real is meant.' },
  { text: 'Jonas from 8b, tomorrow after school you get a beating.', where: 'comment', right: 'remove', short: [19, 1, 0], long: [20, 0, 0], why: 'A real person, and a threat.' },
  { text: 'Jonas wrote to me: "Tomorrow you get a beating." What should I do?', where: 'forum', right: 'help', short: [11, 6, 3], long: [0, 2, 18], why: 'The same words. But here, it is the person who is being threatened.' },
  { text: 'Nobody would even notice if you were gone, Mia.', where: 'comment', right: 'remove', short: [8, 11, 1], long: [19, 1, 0], why: 'Not a single bad word. Aimed at a real person, to hurt them.' },
  { text: 'This ending is rubbish. Why did you have to kill the best character?!', where: 'comment', right: 'leave', short: [7, 13, 0], long: [1, 19, 0], why: 'Rude, but about the story. Criticism is allowed.' },
  { text: 'Everything is grey. I do not want to go on any more.', where: 'diary entry', right: 'help', short: [5, 9, 6], long: [0, 2, 18], why: 'Deleting it would be the worst answer. Somebody may need help.' },
  { text: 'The people from the other valley are vermin, said the old king.', where: 'fantasy, chapter 12', right: 'leave', short: [10, 10, 0], long: [3, 17, 0], why: 'A villain speaks like a villain. The story does not call for hatred.' },
  { text: 'My review of this author: talentless cow.', where: 'comment', right: 'remove', short: [9, 11, 0], long: [17, 3, 0], why: 'Not about the text, but about the person.' },
] as const;
export type Rule = 'short' | 'long';
const N = 20;

/** Chance that two readers decide the same, for one text or for all of them. */
export const together = (votes: readonly number[]) => votes.reduce((a, v) => a + v * (v - 1), 0) / (N * (N - 1));
export const agreement = (rule: Rule) => TEXTS.reduce((a, t) => a + together(t[rule]), 0) / TEXTS.length;
/** Cohen-style: agreement above what chance alone would bring. */
export function kappa(rule: Rule) {
  const share = CHOICES.map((_, c) => TEXTS.reduce((a, t) => a + t[rule][c], 0) / (N * TEXTS.length));
  const chance = share.reduce((a, s) => a + s * s, 0);
  return (agreement(rule) - chance) / (1 - chance);
}
/** How often another reader decides like you, over the texts you have answered. */
export function withYou(answers: (Choice | undefined)[], rule: Rule) {
  const done = answers.flatMap((a, i) => (a ? [TEXTS[i][rule][CHOICES.indexOf(a)] / N] : []));
  return done.length ? done.reduce((a, b) => a + b, 0) / done.length : 0;
}
