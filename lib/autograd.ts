// A tiny scalar autograd engine in the style of micrograd, for the lesson 5.2 widget.
// Gradients are checked against PyTorch in tests/fixtures/nn-basics-ref.json.

export class Value {
  data: number;
  grad = 0;
  readonly parents: Value[];
  readonly op: string;
  label: string;
  /** Pushes this node's gradient to its parents. Set by the operation that created the node. */
  backwardStep: (accumulate: boolean) => void = () => {};

  constructor(data: number, parents: Value[] = [], op = '', label = '') {
    this.data = data;
    this.parents = parents;
    this.op = op;
    this.label = label;
  }

  static from(v: Value | number) {
    return v instanceof Value ? v : new Value(v);
  }

  add(o: Value | number) {
    const other = Value.from(o);
    const out = new Value(this.data + other.data, [this, other], '+');
    out.backwardStep = (acc) => {
      deposit(this, out.grad, acc);
      deposit(other, out.grad, acc);
    };
    return out;
  }

  mul(o: Value | number) {
    const other = Value.from(o);
    const out = new Value(this.data * other.data, [this, other], '×');
    out.backwardStep = (acc) => {
      deposit(this, other.data * out.grad, acc);
      deposit(other, this.data * out.grad, acc);
    };
    return out;
  }

  pow(k: number) {
    const out = new Value(this.data ** k, [this], `^${k}`);
    out.backwardStep = (acc) => deposit(this, k * this.data ** (k - 1) * out.grad, acc);
    return out;
  }

  neg() {
    return this.mul(-1);
  }

  sub(o: Value | number) {
    return this.add(Value.from(o).neg());
  }

  div(o: Value | number) {
    return this.mul(Value.from(o).pow(-1));
  }

  tanh() {
    const t = Math.tanh(this.data);
    const out = new Value(t, [this], 'tanh');
    out.backwardStep = (acc) => deposit(this, (1 - t * t) * out.grad, acc);
    return out;
  }

  exp() {
    const e = Math.exp(this.data);
    const out = new Value(e, [this], 'exp');
    out.backwardStep = (acc) => deposit(this, e * out.grad, acc);
    return out;
  }

  relu() {
    const out = new Value(this.data > 0 ? this.data : 0, [this], 'ReLU');
    out.backwardStep = (acc) => deposit(this, (this.data > 0 ? 1 : 0) * out.grad, acc);
    return out;
  }

  abs() {
    const out = new Value(Math.abs(this.data), [this], 'abs');
    out.backwardStep = (acc) => deposit(this, Math.sign(this.data) * out.grad, acc);
    return out;
  }

  /** Nodes in topological order: every node comes after all the nodes it was computed from. */
  topo(): Value[] {
    const order: Value[] = [];
    const seen = new Set<Value>();
    const visit = (v: Value) => {
      if (seen.has(v)) return;
      seen.add(v);
      v.parents.forEach(visit);
      order.push(v);
    };
    visit(this);
    return order;
  }

  /** Full backward pass: zero every grad, seed this node with 1, then visit nodes in reverse topological order. */
  backward(accumulate = true) {
    const order = this.topo();
    order.forEach((v) => (v.grad = 0));
    this.grad = 1;
    for (let i = order.length - 1; i >= 0; i--) order[i].backwardStep(accumulate);
  }
}

/** The heart of the engine: a node used in several places must add up (+=) the gradient from each use. */
function deposit(v: Value, g: number, accumulate: boolean) {
  v.grad = accumulate ? v.grad + g : g;
}

// ---------- the two graphs shown in the widget ----------

export interface Graph {
  output: Value;
  nodes: Value[]; // topological order
  leaves: Value[];
  rebuild: (values: Record<string, number>) => Value; // recomputes the output from new leaf values (for numerical checks)
}

const leaf = (data: number, label: string) => new Value(data, [], '', label);

/** Karpathy's neuron: o = tanh(x1·w1 + x2·w2 + b). */
export function neuronGraph(v: Record<string, number> = { x1: 2, x2: 0, w1: -3, w2: 1, b: 6.8813735870195432 }): Graph {
  const build = (q: Record<string, number>) => {
    const L = { x1: leaf(q.x1, 'x1'), w1: leaf(q.w1, 'w1'), x2: leaf(q.x2, 'x2'), w2: leaf(q.w2, 'w2'), b: leaf(q.b, 'b') };
    const x1w1 = L.x1.mul(L.w1);
    x1w1.label = 'x1·w1';
    const x2w2 = L.x2.mul(L.w2);
    x2w2.label = 'x2·w2';
    const s = x1w1.add(x2w2);
    s.label = 's';
    const n = s.add(L.b);
    n.label = 'n';
    const o = n.tanh();
    o.label = 'o';
    return { o, leaves: Object.values(L) };
  };
  const { o, leaves } = build(v);
  return { output: o, nodes: o.topo(), leaves, rebuild: (q) => build(q).o };
}

/** A value used twice: d = a·b, e = a + b, f = d·e. */
export function reuseGraph(v: Record<string, number> = { a: -2, b: 3 }): Graph {
  const build = (q: Record<string, number>) => {
    const a = leaf(q.a, 'a');
    const b = leaf(q.b, 'b');
    const d = a.mul(b);
    d.label = 'd';
    const e = a.add(b);
    e.label = 'e';
    const f = d.mul(e);
    f.label = 'f';
    return { f, leaves: [a, b] };
  };
  const { f, leaves } = build(v);
  return { output: f, nodes: f.topo(), leaves, rebuild: (q) => build(q).f };
}

/** Central-difference estimate of d(output)/d(leaf), to check the backward pass. */
export function numericalGrad(g: Graph, leafLabel: string, h = 1e-6) {
  const base = Object.fromEntries(g.leaves.map((l) => [l.label, l.data]));
  const up = g.rebuild({ ...base, [leafLabel]: base[leafLabel] + h }).data;
  const down = g.rebuild({ ...base, [leafLabel]: base[leafLabel] - h }).data;
  return (up - down) / (2 * h);
}
