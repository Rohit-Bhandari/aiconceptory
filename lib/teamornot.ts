// Lesson 17.1: a decision test. Which facts about a task speak for more than one agent?
export type Cause = 'none' | 'wrong' | 'tools' | 'reading' | 'rights' | 'eyes';
export interface Facts {
  tried: boolean; // one agent was built and measured
  good: boolean; // it reaches the goal
  cause: Cause; // what goes wrong with one agent
  apart: boolean; // the parts can be done without knowing of each other
}
export type Answer = 'one' | 'repair' | 'more';
export interface Step {
  q: string;
  a: string;
}
export interface Result {
  answer: Answer;
  path: Step[];
  advice: string;
}

export const ANSWERS: Record<Answer, string> = { one: 'One agent', repair: 'One agent, repaired', more: 'More than one' };

const CAUSES: Record<Cause, string> = {
  none: 'Nothing special',
  wrong: 'It is wrong everywhere',
  tools: 'Too many tools',
  reading: 'Too much to read',
  rights: 'Parts need different rights',
  eyes: 'It overlooks its own mistakes',
};

export function decide(f: Facts): Result {
  const path: Step[] = [{ q: 'Has one agent been measured?', a: f.tried ? 'Yes' : 'No' }];
  const end = (answer: Answer, advice: string): Result => ({ answer, path, advice });
  if (!f.tried) return end('one', 'Build one agent first. Without it, you do not know what a team should improve.');
  path.push({ q: 'Is it good enough?', a: f.good ? 'Yes' : 'No' });
  if (f.good) return end('one', 'Stop here. Every further agent only adds cost.');
  path.push({ q: 'What goes wrong?', a: CAUSES[f.cause] });
  if (f.cause === 'tools') return end('repair', 'Show the agent only the tools that fit the message.');
  if (f.cause === 'rights') return end('more', 'Separate them. A fixed form goes from one to the other, and never free text with orders in it.');
  if (f.cause === 'eyes') return end('more', 'Add one checker that sees the result and the source, but not the reasoning.');
  if (f.cause !== 'reading') return end('repair', 'A team of the same model makes the same mistakes. Improve the prompt, the tools or the model.');
  path.push({ q: 'Can the parts be done apart?', a: f.apart ? 'Yes' : 'No' });
  if (f.apart) return end('more', 'Several readers at the same time, and one agent that writes.');
  return end('repair', 'Keep one agent, and keep its context small: shorter tool results, and notes in a file.');
}

export interface Case extends Facts {
  id: string;
  name: string;
  text: string;
}
const measured = { tried: true, good: false, apart: false };
export const CASES: Case[] = [
  { id: 'boss', name: 'Vet practice', text: 'The boss wants five agents for the phone: one each for appointments, medicine, invoices, the lab and the ward. Nothing has been built yet.', tried: false, good: false, cause: 'none', apart: false },
  { id: 'library', name: 'Library', text: 'One agent answers questions about loans. It solves 94% of the test cases, and the goal was 90%. A colleague suggests a team, to get even better.', tried: true, good: true, cause: 'none', apart: false },
  { id: 'office', name: 'City office', text: 'One agent has 60 tools, one for each form. It often opens the wrong form. When it has the right one, it fills it in well.', ...measured, cause: 'tools' },
  { id: 'grants', name: 'Foundation', text: 'Eighty old projects must be compared, each one with a report of 40 pages. One agent forgets the first ones. Each report can be judged alone.', ...measured, cause: 'reading', apart: true },
  { id: 'novel', name: 'Crime novel', text: 'One agent writes a novel, and forgets in chapter 9 who had the key in chapter 2. Somebody suggests ten agents, one per chapter.', ...measured, cause: 'reading' },
  { id: 'mail', name: 'Invoices by email', text: 'One agent reads emails from strangers, and may also pay invoices. In a test, an email talked it into a payment.', ...measured, cause: 'rights' },
  { id: 'contract', name: 'Translated contract', text: 'One agent translates contracts, and then checks its own translation. It nearly always finds it good, even if a sentence is missing.', ...measured, cause: 'eyes' },
  { id: 'tutor', name: 'Maths help', text: 'One agent explains homework, and miscalculates in every fifth task. Somebody suggests three agents of the same kind that discuss it.', ...measured, cause: 'wrong' },
];
