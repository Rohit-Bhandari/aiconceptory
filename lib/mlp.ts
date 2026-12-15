// Perceptron and a one-hidden-layer network on XOR-shaped data, for the lesson 5.1 widget.
// Training matches PyTorch (float64, full-batch gradient descent); see tests/fixtures/nn-basics-ref.json.

/** 40 points in four clusters: class 0 at bottom-left and top-right, class 1 at top-left and bottom-right. */
export const XOR_X: [number, number][] = [
  [-1.22, -1.37], [-1.07, -0.88], [-0.68, -0.97], [-1.15, -1.22], [-0.79, -0.54], [-0.92, -1.35], [-1.27, -0.55], [-0.94, -1.48], [-1.02, -1.33], [-1.18, -1.14],
  [0.8, 1.15], [0.98, 0.83], [1.11, 1.23], [0.54, 0.93], [0.73, 0.95], [0.64, 1.01], [0.99, 0.91], [0.71, 0.89], [0.69, 0.62], [1.06, 0.69],
  [-0.67, 1.2], [-1.56, 1.08], [-1.31, 1.01], [-0.99, 0.44], [-1.07, 0.93], [-0.73, 0.67], [-0.79, 0.69], [-1.09, 0.76], [-0.59, 1.16], [-0.32, 1.18],
  [1.24, -0.76], [0.83, -1.02], [1.38, -1.11], [1.05, -1.01], [1.17, -1.1], [0.96, -0.93], [1.03, -1.24], [1.25, -1.36], [0.66, -1.36], [1.27, -1.1],
];
export const XOR_Y: number[] = XOR_X.map((_, i) => (i < 20 ? 0 : 1));

// ---------- perceptron ----------

export interface Perceptron {
  w: [number, number];
  b: number;
  epochs: number;
  mistakes: number[]; // mistakes made during each epoch
}

export const newPerceptron = (): Perceptron => ({ w: [0, 0], b: 0, epochs: 0, mistakes: [] });

/** One pass of Rosenblatt's rule: when a point is on the wrong side (or on the line), move the line towards it. */
export function perceptronEpoch(p: Perceptron, X = XOR_X, Y = XOR_Y): Perceptron {
  let [w0, w1] = p.w;
  let b = p.b;
  let m = 0;
  X.forEach(([x0, x1], i) => {
    const t = Y[i] === 1 ? 1 : -1;
    if (t * (w0 * x0 + w1 * x1 + b) <= 0) {
      w0 += t * x0;
      w1 += t * x1;
      b += t;
      m++;
    }
  });
  return { w: [w0, w1], b, epochs: p.epochs + 1, mistakes: [...p.mistakes, m] };
}

export function perceptronAccuracy(p: Perceptron, X = XOR_X, Y = XOR_Y) {
  return X.filter(([x0, x1], i) => (p.w[0] * x0 + p.w[1] * x1 + p.b > 0 ? 1 : 0) === Y[i]).length / X.length;
}

// ---------- one-hidden-layer network ----------

export type Act = 'tanh' | 'relu' | 'linear';

export interface Net {
  W1: number[][]; // H x 2
  b1: number[];
  w2: number[];
  b2: number;
  act: Act;
  steps: number;
}

/** Fixed, symmetry-breaking start: W1[j][i] = 0.8 sin(1.7(j+1) + 2.3 i + 0.4), w2[j] = 0.8 cos(1.3(j+1)), biases 0. */
export function initNet(H: number, act: Act): Net {
  return {
    W1: Array.from({ length: H }, (_, j) => [0, 1].map((i) => 0.8 * Math.sin(1.7 * (j + 1) + 2.3 * i + 0.4))),
    b1: new Array(H).fill(0),
    w2: Array.from({ length: H }, (_, j) => 0.8 * Math.cos(1.3 * (j + 1))),
    b2: 0,
    act,
    steps: 0,
  };
}

const actFn = (a: Act, z: number) => (a === 'tanh' ? Math.tanh(z) : a === 'relu' ? Math.max(0, z) : z);
const actGrad = (a: Act, z: number, h: number) => (a === 'tanh' ? 1 - h * h : a === 'relu' ? (z > 0 ? 1 : 0) : 1);
export const sigmoid = (z: number) => 1 / (1 + Math.exp(-z));

export interface Forward {
  z1: number[];
  h: number[];
  z: number;
  p: number;
}

/** Forward pass for one point: hidden pre-activations z1, hidden outputs h, output logit z and probability p. */
export function forward(net: Net, x: [number, number]): Forward {
  const z1 = net.W1.map((row, j) => row[0] * x[0] + row[1] * x[1] + net.b1[j]);
  const h = z1.map((v) => actFn(net.act, v));
  const z = h.reduce((s, v, j) => s + v * net.w2[j], net.b2);
  return { z1, h, z, p: sigmoid(z) };
}

/** Mean binary cross-entropy computed from logits, the stable way. */
export function lossAcc(net: Net, X = XOR_X, Y = XOR_Y) {
  let loss = 0;
  let correct = 0;
  X.forEach((x, i) => {
    const { z } = forward(net, x);
    loss += Math.max(z, 0) - z * Y[i] + Math.log1p(Math.exp(-Math.abs(z)));
    if ((z > 0 ? 1 : 0) === Y[i]) correct++;
  });
  return { loss: loss / X.length, acc: correct / X.length };
}

/** One full-batch gradient-descent step, with gradients written out by hand (backprop). */
export function step(net: Net, lr: number, X = XOR_X, Y = XOR_Y): Net {
  const H = net.w2.length;
  const N = X.length;
  const gW1 = Array.from({ length: H }, () => [0, 0]);
  const gb1 = new Array(H).fill(0);
  const gw2 = new Array(H).fill(0);
  let gb2 = 0;
  X.forEach((x, i) => {
    const f = forward(net, x);
    const dz = (f.p - Y[i]) / N; // dLoss/dlogit for mean BCE
    gb2 += dz;
    for (let j = 0; j < H; j++) {
      gw2[j] += dz * f.h[j];
      const dz1 = dz * net.w2[j] * actGrad(net.act, f.z1[j], f.h[j]);
      gb1[j] += dz1;
      gW1[j][0] += dz1 * x[0];
      gW1[j][1] += dz1 * x[1];
    }
  });
  return {
    W1: net.W1.map((row, j) => row.map((v, i) => v - lr * gW1[j][i])),
    b1: net.b1.map((v, j) => v - lr * gb1[j]),
    w2: net.w2.map((v, j) => v - lr * gw2[j]),
    b2: net.b2 - lr * gb2,
    act: net.act,
    steps: net.steps + 1,
  };
}

export function trainNet(H: number, act: Act, lr: number, steps: number): Net {
  let n = initNet(H, act);
  for (let s = 0; s < steps; s++) n = step(n, lr);
  return n;
}
