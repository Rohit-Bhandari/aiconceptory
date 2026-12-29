/** A tiny robot policy: which kitchen it sees and which words it hears decide what it does. Trained in the browser, without chance. */
const WORDS = ['switch on', 'stove', 'hot plate', 'open', 'drawer', 'chest', 'take', 'cup', 'mug'];
export const ACTIONS = ['switches on the stove', 'opens the drawer', 'takes the cup', 'asks'] as const;
const TASKS = [[['switch on', 'stove'], ['switch on', 'hot plate']], [['open', 'drawer'], ['open', 'chest']], [['take', 'cup'], ['take', 'mug']]];
export const SENTENCES = {
  known: { text: 'Switch on the stove', words: ['switch on', 'stove'], wants: 0 },
  syn: { text: 'Switch on the hot plate', words: ['switch on', 'hot plate'], wants: 0 },
  other: { text: 'Take the cup', words: ['take', 'cup'], wants: 2 },
  othersyn: { text: 'Take the mug', words: ['take', 'mug'], wants: 2 },
  none: { text: '(says nothing)', words: [] as string[], wants: 3 },
} as const;
export type Sentence = keyof typeof SENTENCES;
export type Lessons = { every: boolean; synonyms: boolean; nothing: boolean };

/** The picture counts three times as much as a word: it is large and always there. */
const input = (kitchen: number, words: readonly string[]) => [...[0, 1, 2].map((i) => (i === kitchen ? 3 : 0)), ...WORDS.map((w) => (words.includes(w) ? 1 : 0))];
const softmax = (z: number[]) => { const m = Math.max(...z), e = z.map((a) => Math.exp(a - m)), s = e.reduce((a, b) => a + b, 0); return e.map((a) => a / s); };

export function train({ every, synonyms, nothing }: Lessons) {
  const examples: [number[], number][] = [];
  for (let k = 0; k < 3; k++) {
    TASKS.forEach((ways, a) => { if (every || a === k) ways.slice(0, synonyms ? 2 : 1).forEach((w) => examples.push([input(k, w), a])); });
    if (nothing) examples.push([input(k, []), 3]);
  }
  const W = ACTIONS.map(() => new Array(12).fill(0) as number[]), b = [0, 0, 0, 0];
  const answer = (f: number[]) => softmax(W.map((w, c) => w.reduce((s, v, i) => s + v * f[i], 0) + b[c]));
  for (let step = 0; step < 400; step++) {
    const errors = examples.map(([f, y]) => answer(f).map((p, c) => (p - (c === y ? 1 : 0)) / examples.length));
    examples.forEach(([f], n) => errors[n].forEach((e, c) => { b[c] -= 0.5 * e; f.forEach((v, i) => { W[c][i] -= 0.5 * e * v; }); }));
  }
  return { count: examples.length, ask: (s: Sentence) => answer(input(0, SENTENCES[s].words)) };
}
