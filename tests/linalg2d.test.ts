import { describe, expect, it } from 'vitest';
import { angleDeg, apply, columns, cosine, describe as describeMatrix, det, dot, fmt, norm, projectOnto, rank, type Mat2 } from '@/lib/linalg2d';

// Expected values were computed with NumPy 2.2 (a @ b, np.linalg.norm, np.linalg.det, np.linalg.matrix_rank).

describe('vector maths', () => {
  it('matches NumPy for dot, norm, cosine, angle and projection', () => {
    const a: [number, number] = [3, 1];
    const b: [number, number] = [1, 2];
    expect(dot(a, b)).toBe(5);
    expect(norm(a)).toBeCloseTo(3.1622776601683795, 12);
    expect(cosine(a, b)).toBeCloseTo(0.7071067811865475, 12);
    expect(angleDeg(a, b)).toBeCloseTo(45, 9);
    const p = projectOnto(b, a)!;
    expect(p.scalar).toBeCloseTo(1.5811388300841895, 12);
    expect(p.vector[0]).toBeCloseTo(1.5, 12);
    expect(p.vector[1]).toBeCloseTo(0.5, 12);
  });

  it('gives the projection a negative length when b points away from a', () => {
    expect(projectOnto([-2, 0], [1, 0])!.scalar).toBe(-2);
  });

  it('returns null instead of NaN for a zero vector', () => {
    expect(cosine([0, 0], [1, 2])).toBeNull();
    expect(angleDeg([1, 2], [0, 0])).toBeNull();
    expect(projectOnto([1, 2], [0, 0])).toBeNull();
  });

  it('keeps the cosine inside [-1, 1] even when rounding would push it past', () => {
    const c = cosine([0.1, 0.2], [0.30000000000000004, 0.6000000000000001])!;
    expect(c).toBeLessThanOrEqual(1);
    expect(angleDeg([0.1, 0.2], [0.30000000000000004, 0.6000000000000001])).not.toBeNaN();
  });

  it('scaling a vector changes the dot product but not the cosine', () => {
    const a: [number, number] = [2, 1];
    const b: [number, number] = [1, 3];
    expect(dot(a, [2, 6])).toBe(2 * dot(a, b));
    expect(cosine(a, [2, 6])).toBeCloseTo(cosine(a, b)!, 12);
  });
});

describe('matrix maths', () => {
  const cases: { m: Mat2; det: number; rank: number; mx: [number, number] }[] = [
    { m: [[2, 1], [1, 3]], det: 5, rank: 2, mx: [4, 7] },
    { m: [[0, -1], [1, 0]], det: 1, rank: 2, mx: [-2, 1] },
    { m: [[1, 2], [2, 4]], det: 0, rank: 1, mx: [5, 10] },
    { m: [[1, 0], [0, -1]], det: -1, rank: 2, mx: [1, -2] },
    { m: [[0, 0], [0, 0]], det: 0, rank: 0, mx: [0, 0] },
    { m: [[1, 1], [0, 1]], det: 1, rank: 2, mx: [3, 2] },
  ];

  it.each(cases)('matches NumPy for $m', ({ m, det: d, rank: r, mx }) => {
    expect(det(m)).toBeCloseTo(d, 12);
    expect(rank(m)).toBe(r);
    expect(apply(m, [1, 2])).toEqual(mx);
  });

  it('reads the columns as the landing spots of (1, 0) and (0, 1)', () => {
    const m: Mat2 = [[2, 1], [1, 3]];
    const [c1, c2] = columns(m);
    expect(c1).toEqual(apply(m, [1, 0]));
    expect(c2).toEqual(apply(m, [0, 1]));
  });

  it('describes area scaling, flips and squashing in plain words', () => {
    expect(describeMatrix([[2, 1], [1, 3]])).toMatch(/multiplied by 5/);
    expect(describeMatrix([[0, -1], [1, 0]])).toMatch(/keep their size/);
    expect(describeMatrix([[1, 0], [0, -1]])).toMatch(/flipped/);
    expect(describeMatrix([[1, 2], [2, 4]])).toMatch(/one line/);
    expect(describeMatrix([[0, 0], [0, 0]])).toMatch(/origin/);
  });

  it('formats numbers without trailing zeros or negative zero', () => {
    expect(fmt(2)).toBe('2');
    expect(fmt(0.70710678)).toBe('0.71');
    expect(fmt(-0.0001)).toBe('0');
  });
});
