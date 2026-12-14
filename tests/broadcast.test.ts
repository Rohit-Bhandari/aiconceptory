import { describe, expect, it } from 'vitest';
import { broadcast, formatShape, parseShape } from '@/lib/broadcast';

describe('parseShape', () => {
  it('reads the common ways people write a shape', () => {
    expect(parseShape('3, 4')).toEqual([3, 4]);
    expect(parseShape('(3,4)')).toEqual([3, 4]);
    expect(parseShape('(3,)')).toEqual([3]);
    expect(parseShape('3x4')).toEqual([3, 4]);
    expect(parseShape(' 5 1 3 ')).toEqual([5, 1, 3]);
  });
  it('treats an empty shape as a scalar', () => {
    expect(parseShape('')).toEqual([]);
    expect(parseShape('()')).toEqual([]);
  });
  it('rejects text that is not a shape', () => {
    expect(parseShape('a, 3')).toBeNull();
    expect(parseShape('3.5')).toBeNull();
    expect(parseShape('-2')).toBeNull();
    expect(parseShape('1,2,3,4,5,6,7')).toBeNull(); // more than 6 dimensions is beyond this tool
  });
});

describe('formatShape', () => {
  it('writes shapes the way NumPy prints them', () => {
    expect(formatShape([3, 4])).toBe('(3,4)');
    expect(formatShape([3])).toBe('(3,)');
    expect(formatShape([])).toBe('()');
  });
});

// Expected results were produced with numpy 2.2.6 (np.broadcast_shapes and a + b).
describe('broadcast', () => {
  it.each([
    [[3, 4], [4], [3, 4]],
    [[5, 1, 3], [1, 4, 3], [5, 4, 3]],
    [[8, 1, 6, 1], [7, 1, 5], [8, 7, 6, 5]],
    [[2, 3], [], [2, 3]],
    [[3, 1], [1, 4], [3, 4]],
  ])('%j with %j gives %j', (a, b, shape) => {
    const r = broadcast(a, b);
    expect(r.ok).toBe(true);
    expect(r.shape).toEqual(shape);
  });

  it('fails like NumPy when trailing sizes differ and neither is 1', () => {
    const r = broadcast([3, 4], [3]);
    expect(r.ok).toBe(false);
    expect(r.message).toBe('operands could not be broadcast together with shapes (3,4) (3,)');
    expect(r.rows.at(-1)!.rule).toBe('clash');
  });

  it('finds a clash further left after a compatible dimension', () => {
    const r = broadcast([2, 1], [8, 4, 3]);
    expect(r.ok).toBe(false);
    expect(r.rows.map((row) => row.rule)).toEqual(['a-missing', 'clash', 'a-is-1']);
  });

  it('explains each dimension, aligned from the right', () => {
    const r = broadcast([5, 1, 3], [4, 3]);
    expect(r.rows).toEqual([
      { a: 5, b: null, result: 5, rule: 'b-missing' },
      { a: 1, b: 4, result: 4, rule: 'a-is-1' },
      { a: 3, b: 3, result: 3, rule: 'same' },
    ]);
  });
});
