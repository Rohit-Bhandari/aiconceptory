import { describe, expect, it } from 'vitest';
import { runOptimizer, SURFACES, type OptName, type SurfaceName } from '@/lib/optim';

// Reference end points from PyTorch 2.14 torch.optim (SGD, SGD with momentum 0.9, RMSprop, Adam), float64.
const cases: [SurfaceName, OptName, number, number, [number, number]][] = [
  ['bowl', 'sgd', 0.07, 30, [-0.20406144691134012, 0.0001428656721360126]],
  ['bowl', 'momentum', 0.02, 30, [0.3165037165464256, -0.14814444906038307]],
  ['bowl', 'momentum', 0.008, 30, [0.04979780058719489, 0.035234240686027915]],
  ['bowl', 'rmsprop', 0.02, 30, [-0.3622728793204307, 0.002999254491150391]],
  ['bowl', 'adam', 0.1, 30, [0.2618545278376031, 0.08359215967572817]],
  ['banana', 'momentum', 0.001, 500, [0.9334756820764579, 0.8710996157660157]],
  ['banana', 'adam', 0.05, 500, [0.6652439080154956, 0.4415636096775462]],
  ['twovalleys', 'sgd', 0.05, 150, [0.9671489378830301, 0.00011177875960697561]],
  ['twovalleys', 'momentum', 0.05, 150, [-1.030362784096662, 0.0003086117834675876]],
];

describe('optimizers', () => {
  it.each(cases)('%s / %s at lr %f for %i steps matches PyTorch', (s, o, lr, n, end) => {
    const run = runOptimizer(SURFACES[s], o, lr, n);
    const last = run.path[run.path.length - 1];
    expect(run.path).toHaveLength(n + 1);
    expect(last[0]).toBeCloseTo(end[0], 9);
    expect(last[1]).toBeCloseTo(end[1], 9);
  });

  it('plain SGD grows without bound once the step is too big for the steep direction', () => {
    const run = runOptimizer(SURFACES.bowl, 'sgd', 0.09, 30);
    expect(run.path[30][1]).toBeCloseTo(646.2348535570517, 6);
    expect(runOptimizer(SURFACES.bowl, 'sgd', 0.2, 200).diverged).toBe(true);
  });

  it('gives gradients that match finite differences on every surface', () => {
    for (const s of Object.values(SURFACES)) {
      const p: [number, number] = [0.3, -0.7];
      const h = 1e-6;
      const g = s.grad(p);
      const gx = (s.f([p[0] + h, p[1]]) - s.f([p[0] - h, p[1]])) / (2 * h);
      const gy = (s.f([p[0], p[1] + h]) - s.f([p[0], p[1] - h])) / (2 * h);
      expect(g[0]).toBeCloseTo(gx, 5);
      expect(g[1]).toBeCloseTo(gy, 5);
    }
  });
});
