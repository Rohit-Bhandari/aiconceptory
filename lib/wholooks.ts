export type View = 'usual' | 'none' | 'odd';
export type Model = 'A' | 'B' | 'C';
export type Item = { id: string; ask: string; usual: string; odd: string; readsC: boolean };
/** What everybody expects (`usual`), and what the odd picture really shows. Model C only looks at colours and writing. */
export const ITEMS: Item[] = [
  { id: 'banana', ask: 'What colour is the banana?', usual: 'yellow', odd: 'blue', readsC: true },
  { id: 'dog', ask: 'How many legs does the dog have?', usual: '4', odd: '5', readsC: false },
  { id: 'clock', ask: 'What time is it?', usual: '10:10', odd: '4:35', readsC: false },
  { id: 'sign', ask: 'What is on the sign?', usual: 'STOP', odd: 'SOUP', readsC: true },
  { id: 'rings', ask: 'How many rings are there?', usual: '5', odd: '6', readsC: false },
  { id: 'light', ask: 'Which light is at the top?', usual: 'red', odd: 'green', readsC: true },
];
export const answer = (m: Model, it: Item, view: View) =>
  m === 'A' && view === 'none' ? 'no picture' : view === 'odd' && (m === 'A' || (m === 'C' && it.readsC)) ? it.odd : it.usual;
export const isRight = (m: Model, it: Item, view: View) => (view === 'none' ? answer(m, it, view) === 'no picture' : answer(m, it, view) === it[view]);
export const score = (m: Model, view: View) => ITEMS.filter((it) => isRight(m, it, view)).length;
