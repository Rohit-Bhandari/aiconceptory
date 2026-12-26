// Lesson 16.1: one small model, six bugs, four harnesses. Recorded from a real run (greedy decoding).
export const HARNESSES = [
  { id: 0, name: 'Model alone', adds: 'It sees the broken code, and answers once.' },
  { id: 1, name: '+ description', adds: 'It also reads what the function should do.' },
  { id: 2, name: '+ test, without details', adds: 'Code runs a test. If it fails, the model hears “The test failed”, and tries again.' },
  { id: 3, name: '+ exact test message', adds: 'It hears what came out, and what would be right.' },
] as const;
export type HarnessId = (typeof HARNESSES)[number]['id'];

/** `from`: the first harness with which the bug was repaired. */
export const BUGS = [
  { name: 'price', from: 0, code: 'return cents - percent', message: '' },
  { name: 'total', from: 1, code: 's = s - s * percent // 100', message: 'The shipping was forgotten. Nobody can guess this from the code.' },
  { name: 'split', from: 1, code: 'return [items // bags] * bags', message: 'One item gets lost: 10 items in 3 bags.' },
  { name: 'label', from: 2, code: "return name.upper() + ' x' + str(n)", message: 'A second look. “Failed” was enough to notice the capital letters.' },
  { name: 'shipping', from: 3, code: 'return 0 if total > 50 else 5', message: 'shipping(50) gave 5, right is 0.' },
  { name: 'stars', from: 3, code: "return '*' * int(x)", message: "stars(4.5) gave '****', right is '*****'." },
];
export const solved = (id: HarnessId) => BUGS.filter((b) => b.from <= id).length;
