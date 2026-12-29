/** Five short programs, each with one silent bug, and small checks that are really carried out. */
export type Check = { ask: string; run: () => { saw: string; ok: boolean } };
export type Program = { name: string; code: string; checks: Check[]; bug: string; fix: string };
const f = (x: number, d = 2) => (Number.isNaN(x) ? 'nan' : !Number.isFinite(x) ? (x > 0 ? 'inf' : '-inf') : x.toFixed(d));
const list = (v: number[], d = 2) => `[${v.map((x) => f(x, d)).join(', ')}]`;

/* 1. attention: the mask for the future is missing. Here, q = k = v = x. */
export function attend(X: number[][]) {
  const d = X[0].length;
  return X.map((q) => {
    const e = X.map((k) => Math.exp(q.reduce((s, v, i) => s + v * k[i], 0) / Math.sqrt(d))), sum = e.reduce((a, b) => a + b, 0), w = e.map((v) => v / sum);
    return { w, out: q.map((_, i) => X.reduce((s, v, j) => s + w[j] * v[i], 0)) };
  });
}
const WORDS = [[1, 0], [0, 1], [1, 1]];

/* 2. k-means: a centre without points becomes the mean of nothing. */
export function kmeans(X: number[], start: number[], rounds = 5) {
  let c = [...start]; const loss: number[] = [];
  for (let r = 0; r < rounds; r++) {
    const near = X.map((x) => c.reduce((b, v, j) => (Math.abs(x - v) < Math.abs(x - c[b]) ? j : b), 0));
    loss.push(X.reduce((s, x, i) => s + (x - c[near[i]]) ** 2, 0));
    c = c.map((_, j) => { const own = X.filter((_, i) => near[i] === j); return own.reduce((a, b) => a + b, 0) / own.length; });
  }
  return { c, loss };
}
const POINTS = [1, 2, 3, 11, 12, 13];

/* 3. logistic regression: log(1 - p) as in the book. */
export const logLoss = (z: number, y: number) => { const p = 1 / (1 + Math.exp(-z)); return -(y * Math.log(p) + (1 - y) * Math.log(1 - p)); };
export function logistic(X: number[], y: number[], steps: number) {
  let w = 0, b = 0; const loss = () => X.reduce((s, x, i) => s + logLoss(w * x + b, y[i]), 0) / X.length;
  for (let s = 0; s < steps; s++) { const e = X.map((x, i) => 1 / (1 + Math.exp(-(w * x + b))) - y[i]); w -= (0.5 * e.reduce((a, v, i) => a + v * X[i], 0)) / X.length; b -= (0.5 * e.reduce((a, v) => a + v, 0)) / X.length; }
  return loss();
}

/* 4. backprop: two layers, one number in and out, two hidden units. The derivative of the ReLU is missing. */
type Net = { w1: number[]; w2: number[] };
const DATA = [[1, 2], [-1, 1], [2, 3]], START: Net = { w1: [0.5, -0.4], w2: [0.3, 0.8] };
export const netLoss = (n: Net) => DATA.reduce((s, [x, y]) => s + (n.w1.reduce((o, w, i) => o + n.w2[i] * Math.max(0, w * x), 0) - y) ** 2, 0) / DATA.length;
export function grads(n: Net) {
  const g: Net = { w1: [0, 0], w2: [0, 0] };
  for (const [x, y] of DATA) {
    const h = n.w1.map((w) => Math.max(0, w * x)), d = (2 * (h.reduce((o, v, i) => o + v * n.w2[i], 0) - y)) / DATA.length;
    n.w2.forEach((w2, i) => { g.w2[i] += d * h[i]; g.w1[i] += d * w2 * x; });
  }
  return g;
}
export function nudge(n: Net, i: number, e = 1e-5) { const at = (d: number) => netLoss({ ...n, w1: n.w1.map((w, j) => (j === i ? w + d : w)) }); return (at(e) - at(-e)) / (2 * e); }
export function trainNet(steps: number, lr = 0.05) { let n = START; for (let s = 0; s < steps; s++) { const g = grads(n); n = { w1: n.w1.map((w, i) => w - lr * g.w1[i]), w2: n.w2.map((w, i) => w - lr * g.w2[i]) }; } return netLoss(n); }

/* 5. tokenizer: joins from left to right whatever is in the list, instead of in the order in which it was learned. */
const LEARNED = ['b c', 'a b']; // first learned: b+c
export function encode(text: string) {
  let t = [...text];
  for (let i = 0; i < t.length - 1;) { if (LEARNED.includes(`${t[i]} ${t[i + 1]}`)) { t = [...t.slice(0, i), t[i] + t[i + 1], ...t.slice(i + 2)]; i = 0; } else i++; }
  return t;
}

export const PROGRAMS: Program[] = [
  {
    name: 'Attention', code: '# each word may only look back\ns = Q @ K.T / sqrt(d)\nw = softmax(s, axis=-1)\nreturn w @ V',
    checks: [
      { ask: 'Does the output have the right shape?', run: () => { const o = attend(WORDS); return { saw: `(${o.length}, ${o[0].out.length}), as expected`, ok: true }; } },
      { ask: 'Does each row of the weights add up to 1?', run: () => { const s = attend(WORDS).map((r) => r.w.reduce((a, b) => a + b, 0)); return { saw: list(s), ok: s.every((v) => Math.abs(v - 1) < 1e-9) }; } },
      { ask: 'Change the last word. Does the first output stay the same?', run: () => { const a = attend(WORDS)[0].out, b = attend([...WORDS.slice(0, 2), [5, -5]])[0].out; return { saw: `before ${list(a)}, after ${list(b)}`, ok: a.every((v, i) => Math.abs(v - b[i]) < 1e-9) }; } },
    ],
    bug: 'It looks into the future.', fix: 's[future] = -inf, before the softmax',
  },
  {
    name: 'k-means', code: 'near = argmin(|x - c|)\nc[j] = X[near == j].mean()',
    checks: [
      { ask: 'Two clearly separate groups: does it find both?', run: () => { const { c } = kmeans(POINTS, [1, 13]); return { saw: `centres ${list(c)}`, ok: Math.abs(c[0] - 2) < 1e-9 && Math.abs(c[1] - 12) < 1e-9 }; } },
      { ask: 'One centre starts far away from everything', run: () => { const { c } = kmeans(POINTS, [1, 13, 500]); return { saw: `centres ${list(c)}`, ok: c.every(Number.isFinite) }; } },
      { ask: 'Does the loss never rise?', run: () => { const { loss } = kmeans(POINTS, [1, 3]); return { saw: list(loss, 0), ok: loss.every((v, i) => !i || v <= loss[i - 1] + 1e-9) }; } },
    ],
    bug: 'A centre without points becomes the mean of nothing.', fix: 'if nobody is near: keep the old centre, or move it to the worst-served point',
  },
  {
    name: 'Logistic regression', code: 'p = 1 / (1 + exp(-z))\nloss = -(y*log(p) + (1-y)*log(1-p))',
    checks: [
      { ask: 'All weights zero: is the loss log(2) = 0.693?', run: () => { const l = logistic([-1, 1], [0, 1], 0); return { saw: f(l, 3), ok: Math.abs(l - Math.log(2)) < 1e-9 }; } },
      { ask: 'Does the loss fall when training?', run: () => { const a = logistic([-2, -1, 1, 2], [0, 0, 1, 1], 0), b = logistic([-2, -1, 1, 2], [0, 0, 1, 1], 100); return { saw: `${f(a, 3)} → ${f(b, 3)}`, ok: b < a }; } },
      { ask: 'A very sure and wrong case: z = 800, y = 0', run: () => { const l = logLoss(800, 0); return { saw: `${f(l)} (right would be 800)`, ok: Number.isFinite(l) }; } },
    ],
    bug: 'With large numbers, p becomes exactly 1, and log(0) is infinite.', fix: 'loss = max(z,0) - z*y + log(1 + exp(-|z|))',
  },
  {
    name: 'Backprop', code: 'h = relu(x @ W1);  out = h @ W2\ndW2 = h.T @ d\ndW1 = x.T @ (d @ W2.T)',
    checks: [
      { ask: 'Nudge a weight a little: does the loss change as predicted?', run: () => { const g = grads(START).w1[1], n = nudge(START, 1); return { saw: `predicted ${f(g)}, measured ${f(n)}`, ok: Math.abs(g - n) < 1e-4 }; } },
      { ask: 'Does the loss fall when training?', run: () => { const a = netLoss(START), b = trainNet(50); return { saw: `${f(a)} → ${f(b)}`, ok: b < a }; } },
      { ask: 'Do the gradients have the shape of the weights?', run: () => { const g = grads(START); return { saw: `(${g.w1.length}) and (${g.w2.length}), as expected`, ok: true }; } },
    ],
    bug: 'The switch of the ReLU was forgotten on the way back. It learns all the same, only worse.', fix: 'dW1 = x.T @ ((d @ W2.T) * (h > 0))',
  },
  {
    name: 'Tokenizer', code: "learned = ['b c', 'a b']        # b+c came first\ngo through the text, join each pair in the list",
    checks: [
      { ask: 'Text to tokens and back: the same text?', run: () => { const b = encode('abcab').join(''); return { saw: `'abcab' → '${b}'`, ok: b === 'abcab' }; } },
      { ask: 'Empty text and a single letter', run: () => ({ saw: `${JSON.stringify(encode(''))} and ${JSON.stringify(encode('a'))}`, ok: encode('').length === 0 && encode('a').length === 1 }) },
      { ask: "'abc', where two pairs compete: is it a + bc?", run: () => { const t = encode('abc'); return { saw: t.join(' + '), ok: t.join() === 'a,bc' }; } },
    ],
    bug: 'It joins whatever comes first, and not whatever was learned first. The model has never seen such tokens.', fix: 'always join the pair that was learned earliest',
  },
];
