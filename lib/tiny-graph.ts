// The computation graph for the gradient stepper in lesson 0.4: L = (w*x + b - y)^2.
// Forward: p = w*x, q = p + b, r = q - y, L = r^2.
// Backward applies the chain rule one operation at a time, from L back to the inputs.

export interface Inputs {
  w: number;
  x: number;
  b: number;
  y: number;
}

export type NodeName = 'w' | 'x' | 'b' | 'y' | 'p' | 'q' | 'r' | 'L';

export interface BackwardStep {
  nodes: NodeName[];
  /** The chain-rule reasoning for this step, in plain notation. */
  rule: string;
}

export interface TinyGraph {
  values: Record<NodeName, number>;
  grads: Record<NodeName, number>;
  steps: BackwardStep[];
}

const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2));

export function tinyGraph({ w, x, b, y }: Inputs): TinyGraph {
  const p = w * x;
  const q = p + b;
  const r = q - y;
  const L = r * r;

  const gL = 1;
  const gr = 2 * r * gL;
  const gq = gr;
  const gy = -gr;
  const gp = gq;
  const gb = gq;
  const gw = gp * x;
  const gx = gp * w;

  return {
    values: { w, x, b, y, p, q, r, L },
    grads: { L: gL, r: gr, q: gq, y: gy, p: gp, b: gb, w: gw, x: gx },
    steps: [
      { nodes: ['L'], rule: 'Start at the loss: dL/dL = 1.' },
      { nodes: ['r'], rule: `L = r², so dL/dr = 2r = 2 × ${fmt(r)} = ${fmt(gr)}.` },
      {
        nodes: ['q', 'y'],
        rule: `r = q − y passes the gradient on: dL/dq = ${fmt(gq)}, and dL/dy = −${fmt(gr)} = ${fmt(gy)}.`,
      },
      { nodes: ['p', 'b'], rule: `q = p + b copies the gradient to both: dL/dp = dL/db = ${fmt(gq)}.` },
      {
        nodes: ['w', 'x'],
        rule: `p = w × x multiplies by the other input: dL/dw = ${fmt(gp)} × x = ${fmt(gw)}, dL/dx = ${fmt(gp)} × w = ${fmt(gx)}.`,
      },
    ],
  };
}
