import { describe, expect, it } from 'vitest';
import { tinyGraph } from '@/lib/tiny-graph';

describe('tinyGraph', () => {
  it('computes the forward pass of L = (w*x + b - y)^2', () => {
    const g = tinyGraph({ w: 3, x: 2, b: 1, y: 5 });
    expect(g.values).toEqual({ w: 3, x: 2, b: 1, y: 5, p: 6, q: 7, r: 2, L: 4 });
  });

  it('gives the analytic gradients, matching what torch.autograd returns', () => {
    // dL/dw = 2(wx+b-y)x, dL/dx = 2(wx+b-y)w, dL/db = 2(wx+b-y), dL/dy = -2(wx+b-y)
    const g = tinyGraph({ w: 3, x: 2, b: 1, y: 5 });
    expect(g.grads).toEqual({ L: 1, r: 4, q: 4, p: 4, b: 4, y: -4, w: 8, x: 12 });
  });

  it('orders backward steps from the loss back to the inputs, one rule each', () => {
    const g = tinyGraph({ w: 3, x: 2, b: 1, y: 5 });
    expect(g.steps.map((s) => s.nodes)).toEqual([['L'], ['r'], ['q', 'y'], ['p', 'b'], ['w', 'x']]);
    expect(g.steps.every((s) => s.rule.length > 0)).toBe(true);
  });

  it('handles a perfect prediction, where every gradient is zero', () => {
    const g = tinyGraph({ w: 2, x: 2, b: 1, y: 5 });
    expect(g.values.L).toBe(0);
    expect(g.grads.w).toBe(0);
  });
});
