import { describe, expect, it } from 'vitest';
import { conv2d, maxPool2, outputSize, receptiveField, relu, RF_PRESETS, patchWindow, toUnit } from '@/lib/conv';
import { IMAGES, KERNELS } from '@/lib/conv-data';
import { lstmGrad, meanForget, rnnGrad, STEPS } from '@/lib/rnn-grad';
import convRef from './fixtures/conv-ref.json';
import rnnRef from './fixtures/rnn-grad-ref.json';

type ConvEntry = {
  shape: number[]; poolShape: number[]; sum: number; sumsq: number; max: number;
  poolSum: number; poolMax: number; y?: number[][]; pool?: number[][];
};
const conv = convRef.conv as Record<string, ConvEntry>;

describe('conv2d matches PyTorch F.conv2d', () => {
  it('covers 4 images x 7 kernels x 2 strides x 2 paddings', () => {
    expect(Object.keys(conv)).toHaveLength(112);
  });
  for (const [key, ref] of Object.entries(conv)) {
    it(key, () => {
      const [img, k, s, pad] = key.split('|');
      const kernel = KERNELS[k];
      const p = pad === 'same' ? Math.floor(kernel.length / 2) : 0;
      const y = conv2d(toUnit(IMAGES[img]), kernel, Number(s), p);
      const pooled = maxPool2(relu(y));
      const flat = y.flat();
      expect([y.length, y[0].length]).toEqual(ref.shape);
      expect([pooled.length, pooled[0].length]).toEqual(ref.poolShape);
      expect(flat.reduce((a, b) => a + b, 0)).toBeCloseTo(ref.sum, 6);
      expect(flat.reduce((a, b) => a + b * b, 0)).toBeCloseTo(ref.sumsq, 6);
      expect(Math.max(...flat)).toBeCloseTo(ref.max, 9);
      expect(pooled.flat().reduce((a, b) => a + b, 0)).toBeCloseTo(ref.poolSum, 6);
      expect(Math.max(...pooled.flat())).toBeCloseTo(ref.poolMax, 9);
      if (ref.y) {
        y.forEach((row, i) => row.forEach((v, j) => expect(v).toBeCloseTo(ref.y![i][j], 7)));
        pooled.forEach((row, i) => row.forEach((v, j) => expect(v).toBeCloseTo(ref.pool![i][j], 7)));
      }
    });
  }
});

describe('shapes and receptive fields', () => {
  it('output size formula', () => {
    expect(outputSize(28, 3, 1, 1)).toBe(28);
    expect(outputSize(28, 3, 1, 0)).toBe(26);
    expect(outputSize(28, 5, 2, 0)).toBe(12);
    expect(outputSize(224, 7, 2, 3)).toBe(112);
  });
  it('window clips to the image', () => {
    expect(patchWindow(0, 0, 28, 3, 1, 1)).toEqual({ r0: 0, c0: 0, r1: 1, c1: 1 });
    expect(patchWindow(5, 6, 28, 3, 2, 0)).toEqual({ r0: 10, c0: 12, r1: 12, c1: 14 });
  });
  it('receptive fields equal those measured with PyTorch gradients', () => {
    for (const preset of RF_PRESETS) {
      const steps = receptiveField(preset.layers);
      expect(steps[steps.length - 1].rf).toBe((convRef.rf as Record<string, number>)[preset.id]);
    }
  });
  it('ResNet-18 sees 435 pixels with a total stride of 32', () => {
    const steps = receptiveField(RF_PRESETS.find((p) => p.id === 'resnet18')!.layers);
    expect(steps[steps.length - 1]).toMatchObject({ rf: 435, jump: 32 });
  });
});

describe('gradients through time match PyTorch autograd', () => {
  it('has 100 steps of input', () => expect(STEPS).toBe(100));
  for (const [key, ref] of Object.entries(rnnRef.rnn as Record<string, number[]>)) {
    it(`RNN scale|T ${key}`, () => {
      const [s, T] = key.split('|').map(Number);
      const g = rnnGrad(s, T);
      g.forEach((v, t) => expect(Math.abs(v - ref[t])).toBeLessThanOrEqual(1e-9 * Math.max(1, ref[t])));
    });
  }
  for (const [key, ref] of Object.entries(rnnRef.lstm as Record<string, number[]>)) {
    it(`LSTM forget bias|T ${key}`, () => {
      const [b, T] = key.split('|').map(Number);
      const g = lstmGrad(b, T);
      g.forEach((v, t) => expect(Math.abs(v - ref[t])).toBeLessThanOrEqual(1e-9 * Math.max(1, ref[t])));
    });
  }
  it('shows the lesson points', () => {
    const r05 = rnnGrad(0.5, 100);
    const r2 = rnnGrad(2, 100);
    const l0 = lstmGrad(0, 100);
    const l5 = lstmGrad(5, 100);
    expect(r05[0]).toBeLessThan(1e-30);
    expect(r2[0]).toBeGreaterThan(1e3);
    expect(l0[0]).toBeLessThan(1e-15);
    expect(l5[0]).toBeGreaterThan(1e-2);
    expect(meanForget(5, 100)).toBeGreaterThan(0.95);
    expect(meanForget(0, 100)).toBeLessThan(0.6);
  });
});
