import { describe, expect, it } from 'vitest';
import ref from './fixtures/nn-basics-ref.json';
import { XOR_X, XOR_Y, forward, initNet, lossAcc, newPerceptron, perceptronAccuracy, perceptronEpoch, step, type Act, type Net } from '@/lib/mlp';
import { Value, neuronGraph, numericalGrad, reuseGraph } from '@/lib/autograd';
import { ACTIVATIONS, SCHEMES, gaussian, layerStats, type Activation, type Scheme } from '@/lib/init-stats';

describe('perceptron and MLP on XOR match NumPy and PyTorch', () => {
  it('uses the same data', () => {
    expect(XOR_X).toEqual(ref.mlp.X);
    expect(XOR_Y).toEqual(ref.mlp.Y);
  });

  it('the perceptron rule never settles on XOR', () => {
    let p = newPerceptron();
    for (let e = 0; e < 20; e++) p = perceptronEpoch(p);
    const [w, b, mistakes, acc] = ref.mlp.perceptron as [number[], number, number[], number];
    expect(p.w[0]).toBeCloseTo(w[0], 9);
    expect(p.w[1]).toBeCloseTo(w[1], 9);
    expect(p.b).toBeCloseTo(b, 9);
    expect(p.mistakes).toEqual(mistakes);
    expect(perceptronAccuracy(p)).toBeCloseTo(acc, 9);
    expect(Math.min(...p.mistakes)).toBeGreaterThan(0);
  });

  it.each(ref.mlp.runs.map((r) => [r.H, r.act, r] as const))('H=%i, %s hidden units: loss and accuracy match PyTorch', (H, act, r) => {
    const at = [0, 1, 10, 100, 300, 1000];
    let net: Net = initNet(H, act as Act);
    let k = 0;
    for (let s = 0; s <= 1000; s++) {
      if (s === at[k]) {
        const { loss, acc } = lossAcc(net);
        expect(loss).toBeCloseTo(r.hist[k][0], 8);
        expect(acc).toBeCloseTo(r.hist[k][1], 9);
        k++;
      }
      if (s < 1000) net = step(net, r.lr);
    }
    const [W1, b1, w2, b2] = r.params as [number[][], number[], number[], number];
    net.W1.forEach((row, j) => row.forEach((v, i) => expect(v).toBeCloseTo(W1[j][i], 6)));
    net.b1.forEach((v, j) => expect(v).toBeCloseTo(b1[j], 6));
    net.w2.forEach((v, j) => expect(v).toBeCloseTo(w2[j], 6));
    expect(net.b2).toBeCloseTo(b2, 6);
  });

  it('the forward pass is the sum of weighted hidden outputs through a sigmoid', () => {
    const net = initNet(2, 'tanh');
    const f = forward(net, [1, -1]);
    const z1 = net.W1.map((w) => w[0] - w[1]);
    expect(f.z1).toEqual(z1);
    expect(f.z).toBeCloseTo(Math.tanh(z1[0]) * net.w2[0] + Math.tanh(z1[1]) * net.w2[1], 12);
    expect(f.p).toBeCloseTo(1 / (1 + Math.exp(-f.z)), 12);
  });
});

describe('scalar autograd matches PyTorch', () => {
  it("Karpathy's neuron", () => {
    const g = neuronGraph();
    g.output.backward();
    const want = ref.graph.neuron as Record<string, number[]>;
    for (const node of g.nodes) {
      expect(node.data).toBeCloseTo(want[node.label.replace('·', '')][0], 12);
      expect(node.grad).toBeCloseTo(want[node.label.replace('·', '')][1], 12);
    }
    for (const l of g.leaves) expect(numericalGrad(g, l.label)).toBeCloseTo(l.grad, 6);
  });

  it('a value used twice needs its gradients added up', () => {
    const g = reuseGraph();
    g.output.backward();
    const want = ref.graph.reuse as Record<string, number[]>;
    for (const node of g.nodes) expect(node.grad).toBeCloseTo(want[node.label][1], 12);
    g.output.backward(false); // the bug: overwrite instead of add
    const a = g.leaves[0];
    expect(a.grad).not.toBeCloseTo(want.a[1], 3);
    expect([3, -6]).toContain(a.grad);
  });

  it.each(ref.graph.random.map((c, i) => [i, c] as const))('random expression %i', (_, c) => {
    const [p, q, r, s] = c.inputs.map((v) => new Value(v));
    const y = p.mul(q).add(r).tanh().mul(s).add(p.pow(2).mul(0.5)).sub(q.div(r.abs().add(1))).add(s.mul(p).exp().mul(0.1)).relu().add(p.sub(s).pow(3));
    y.backward();
    expect(y.data).toBeCloseTo(c.y, 10);
    [p, q, r, s].forEach((v, i) => expect(v.grad).toBeCloseTo(c.grads[i], 9));
  });
});

describe('activation statistics match NumPy', () => {
  it('generates the same random numbers', () => {
    const X = gaussian(1, 2);
    expect(X[0]).toBeCloseTo(ref.init.x00, 12);
    expect(X[1]).toBeCloseTo(ref.init.x01, 12);
    expect(gaussian(100, 1)[0]).toBeCloseTo(ref.init.w0_00, 12);
  });

  const cases = SCHEMES.flatMap((s) => ACTIVATIONS.map((a) => [s.id, a] as [Scheme, Activation]));
  it.each(cases)('%s weights with %s', (scheme, act) => {
    const want = (ref.init.cases as Record<string, Record<string, number[]>>)[`${scheme}-${act}`];
    const got = layerStats(scheme, act);
    const rel = (a: number, b: number) => Math.abs(a - b) / Math.max(Math.abs(b), 1e-300);
    for (const key of ['actStd', 'actMean', 'gradStd', 'wgradStd'] as const) {
      got[key].forEach((v, l) => expect(rel(v, want[key][l]) < 1e-6 || Math.abs(v - want[key][l]) < 1e-12).toBe(true));
    }
    got.saturated.forEach((v, l) => expect(v).toBeCloseTo(want.saturated[l], 3));
    got.zero.forEach((v, l) => expect(v).toBeCloseTo(want.zero[l], 3));
  });

  it('shows the classic regimes', () => {
    expect(layerStats('small', 'tanh').actStd[9]).toBeLessThan(1e-9); // vanishing
    expect(layerStats('one', 'relu').actStd[9]).toBeGreaterThan(1e7); // exploding
    expect(layerStats('one', 'tanh').saturated[9]).toBeGreaterThan(0.7); // saturated
    const he = layerStats('he', 'relu');
    expect(he.actStd[9]).toBeGreaterThan(0.5);
    expect(he.gradStd[0]).toBeGreaterThan(0.5);
    expect(layerStats('xavier', 'relu').actStd[9]).toBeLessThan(0.05); // Xavier is too small for ReLU
  });
});
