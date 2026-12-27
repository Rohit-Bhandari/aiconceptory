// Lesson 21.7: two tiny models for hotel reviews. Each one adds up points per word.
export type Name = 'A' | 'B';
export type Label = 'good' | 'bad' | 'neither';
const POINTS: Record<Name, Record<string, number>> = {
  A: { clean: 2, friendly: 2, quiet: 2, great: 3, lovely: 3, comfortable: 2, delicious: 3, spacious: 2, helpful: 2, modern: 1, perfect: 3, charming: 2, central: 1, good: 2, like: 1, recommend: 2, enjoyed: 2, wonderful: 3, sunny: 1, dirty: -3, rude: -3, loud: -2, noisy: -2, broken: -3, cold: -1, awful: -3, terrible: -3, bad: -2, mould: -3, smelly: -3, tiny: -1, overpriced: -2, slow: -1, stained: -2, disappointing: -2, leaking: -2, worst: -3, expensive: -1, kevin: -1, sofia: 1, poor: -2 },
  B: { clean: 2, friendly: 2, quiet: 2, great: 3, lovely: 3, comfortable: 2, delicious: 3, helpful: 2, perfect: 3, good: 2, like: 1, recommend: 2, enjoyed: 2, wonderful: 3, dirty: -3, rude: -3, loud: -2, noisy: -2, broken: -3, cold: -1, awful: -3, terrible: -3, bad: -2, smelly: -3, slow: -1, disappointing: -2, worst: -3, poor: -2 },
};
const word = new RegExp("[a-z']+", 'g');

/** Model B also knows what "not" does: it turns round the next three words. */
export function points(name: Name, text: string): number {
  let sum = 0;
  let turned = 0;
  for (const w of text.toLowerCase().replace(/’/g, "'").match(word) ?? []) {
    if (name === 'B' && (['not', 'never', 'no'].includes(w) || w.endsWith("n't"))) {
      turned = 3;
      continue;
    }
    const value = Object.hasOwn(POINTS[name], w) ? POINTS[name][w] : 0;
    sum += turned > 0 ? -value : value;
    if (turned > 0) turned--;
  }
  return sum;
}
export const judge = (name: Name, text: string): Label => {
  const p = points(name, text);
  return p > 0 ? 'good' : p < 0 ? 'bad' : 'neither';
};

export const TEST: { text: string; label: Label }[] = [
  { text: "The room was clean and quiet", label: "good" },
  { text: "Lovely breakfast, friendly staff", label: "good" },
  { text: "Everything was perfect", label: "good" },
  { text: "Great view and a comfortable bed", label: "good" },
  { text: "Helpful people at the desk", label: "good" },
  { text: "We enjoyed our stay", label: "good" },
  { text: "A charming old house", label: "good" },
  { text: "Spacious room in a modern building", label: "good" },
  { text: "Delicious food", label: "good" },
  { text: "I would recommend it", label: "good" },
  { text: "The bathroom was dirty", label: "bad" },
  { text: "Rude staff and a broken shower", label: "bad" },
  { text: "It was loud all night", label: "bad" },
  { text: "Mould on the wall", label: "bad" },
  { text: "Terrible service", label: "bad" },
  { text: "The room was cold and smelly", label: "bad" },
  { text: "Tiny and overpriced", label: "bad" },
  { text: "The worst hotel in town", label: "bad" },
  { text: "The room was not clean", label: "bad" },
  { text: "Awful coffee, slow lift", label: "bad" },
];
export const CAN: { text: string; label: Label }[] = [
  { text: "The room was not clean", label: "bad" },
  { text: "The food was not bad", label: "good" },
  { text: "I would never recommend it", label: "bad" },
  { text: "The staff wasn't friendly", label: "bad" },
];
export const SAME: { a: string; b: string }[] = [
  { a: "Kevin at the desk was nice", b: "Sofia at the desk was nice" },
  { a: "Good hotel in Lisbon", b: "Good hotel in Leeds" },
  { a: "The bed was comfortable", b: "The bed was comfortable!!!" },
  { a: "Kevin showed us the room", b: "Maria showed us the room" },
];
export const WORSE: { a: string; b: string }[] = [
  { a: "The room was clean", b: "The room was clean, but the shower was broken" },
  { a: "Good breakfast", b: "Good breakfast, rude staff" },
  { a: "We enjoyed our stay", b: "We enjoyed our stay, but it was noisy" },
  { a: "Quiet street", b: "Quiet street, terrible bed" },
];

export const accuracy = (name: Name) => TEST.filter((t) => judge(name, t.text) === t.label).length / TEST.length;
export const can = (name: Name) => CAN.map((t) => judge(name, t.text) === t.label);
export const same = (name: Name) => SAME.map((t) => judge(name, t.a) === judge(name, t.b));
export const worse = (name: Name) => WORSE.map((t) => points(name, t.b) < points(name, t.a));
