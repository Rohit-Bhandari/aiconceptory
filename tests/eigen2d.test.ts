import { describe, expect, it } from 'vitest';
import { eig2, offLine, svd2 } from '@/lib/eigen2d';
import { apply, type Mat2, type Vec2 } from '@/lib/linalg2d';

// Reference values from NumPy 2.2 (np.linalg.eig, np.linalg.svd). Vectors are compared up to sign.
const sameLine = (a: Vec2, b: Vec2) => expect(Math.abs(a[0] * b[1] - a[1] * b[0])).toBeLessThan(1e-6);

describe('eig2', () => {
  it('matches NumPy for a symmetric matrix', () => {
    const e = eig2([[2, 1], [1, 2]]);
    expect(e.kind).toBe('real');
    if (e.kind !== 'real' || !e.vectors) throw new Error();
    expect(e.values[0]).toBeCloseTo(3, 9);
    expect(e.values[1]).toBeCloseTo(1, 9);
    sameLine(e.vectors[0], [0.707107, 0.707107]);
    sameLine(e.vectors[1], [-0.707107, 0.707107]);
  });

  it('matches NumPy for 3Blue1Brown\'s example [[3, 1], [0, 2]]', () => {
    const e = eig2([[3, 1], [0, 2]]);
    if (e.kind !== 'real' || !e.vectors) throw new Error();
    expect(e.values).toEqual([3, 2]);
    sameLine(e.vectors[0], [1, 0]);
    sameLine(e.vectors[1], [-0.707107, 0.707107]);
  });

  it('satisfies M v = λ v for an unsymmetric matrix', () => {
    const m: Mat2 = [[1, -2], [-1, 0.5]];
    const e = eig2(m);
    if (e.kind !== 'real' || !e.vectors) throw new Error();
    expect(e.values[0]).toBeCloseTo(2.186141, 5);
    expect(e.values[1]).toBeCloseTo(-0.686141, 5);
    e.vectors.forEach((v, i) => {
      const mv = apply(m, v);
      expect(mv[0]).toBeCloseTo(e.values[i] * v[0], 9);
      expect(mv[1]).toBeCloseTo(e.values[i] * v[1], 9);
    });
  });

  it('reports complex eigenvalues for a rotation', () => {
    expect(eig2([[0, -1], [1, 0]])).toEqual({ kind: 'complex', re: 0, im: 1 });
  });

  it('finds only one direction for a shear, and every direction for a multiple of I', () => {
    const shear = eig2([[1, 1], [0, 1]]);
    if (shear.kind !== 'real' || !shear.vectors) throw new Error();
    sameLine(shear.vectors[0], shear.vectors[1]);
    sameLine(shear.vectors[0], [1, 0]);
    expect(eig2([[2, 0], [0, 2]])).toEqual({ kind: 'real', values: [2, 2], vectors: null });
  });

  it('includes a zero eigenvalue for a rank-1 matrix', () => {
    const e = eig2([[1, 2], [2, 4]]);
    if (e.kind !== 'real') throw new Error();
    expect(e.values[0]).toBeCloseTo(5, 9);
    expect(e.values[1]).toBeCloseTo(0, 9);
  });
});

describe('svd2', () => {
  const cases: { m: Mat2; s: [number, number]; u1: Vec2; v1: Vec2 }[] = [
    { m: [[2, 1], [1, 2]], s: [3, 1], u1: [0.707107, 0.707107], v1: [0.707107, 0.707107] },
    { m: [[3, 1], [0, 2]], s: [3.256617, 1.842403], u1: [0.957092, 0.289784], v1: [0.881675, 0.471858] },
    { m: [[1, 1], [0, 1]], s: [1.618034, 0.618034], u1: [0.850651, 0.525731], v1: [0.525731, 0.850651] },
    { m: [[1, 2], [2, 4]], s: [5, 0], u1: [0.447214, 0.894427], v1: [0.447214, 0.894427] },
    { m: [[1, -2], [-1, 0.5]], s: [2.422078, 0.619303], u1: [-0.91759, 0.397529], v1: [-0.542971, 0.839751] },
  ];

  it.each(cases)('matches NumPy for $m', ({ m, s, u1, v1 }) => {
    const r = svd2(m);
    expect(r.s[0]).toBeCloseTo(s[0], 5);
    expect(r.s[1]).toBeCloseTo(s[1], 5);
    sameLine(r.u[0], u1);
    sameLine(r.v[0], v1);
  });

  it('rebuilds M as σ₁u₁v₁ᵀ + σ₂u₂v₂ᵀ', () => {
    const m: Mat2 = [[1, -2], [-1, 0.5]];
    const { s, u, v } = svd2(m);
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 2; j++)
        expect(s[0] * u[0][i] * v[0][j] + s[1] * u[1][i] * v[1][j]).toBeCloseTo(m[i][j], 9);
  });

  it('gives singular values 1 and 1 for a rotation', () => {
    const r = svd2([[0, -1], [1, 0]]);
    expect(r.s[0]).toBeCloseTo(1, 9);
    expect(r.s[1]).toBeCloseTo(1, 9);
  });
});

describe('offLine', () => {
  it('is 0 on an eigenvector and positive elsewhere', () => {
    expect(offLine([[3, 1], [0, 2]], [1, 0])).toBeCloseTo(0, 12);
    expect(offLine([[3, 1], [0, 2]], [0, 1])!).toBeGreaterThan(0.1);
    expect(offLine([[1, 2], [2, 4]], [2, -1])).toBeNull();
  });
});
