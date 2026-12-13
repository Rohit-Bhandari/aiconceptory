import { describe, it, expect } from 'vitest';
import { MINIMUM, START, describeRun, loss, run, step } from '@/lib/descent';

const dist = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);

describe('gradient descent on the demo loss', () => {
  it('has its lowest loss at MINIMUM', () => {
    const here = loss(MINIMUM);
    for (const [dx, dy] of [[0.1, 0], [-0.1, 0], [0, 0.1], [0, -0.1], [0.3, -0.2]]) {
      expect(loss({ x: MINIMUM.x + dx, y: MINIMUM.y + dy })).toBeGreaterThan(here);
    }
  });

  it('does not move from the minimum', () => {
    const p = step(MINIMUM, 0.5);
    expect(dist(p, MINIMUM)).toBeLessThan(1e-12);
  });

  it('settles within 0.05 of the minimum after 100 steps at lr 0.1', () => {
    const path = run(START, 0.1, 100);
    expect(path).toHaveLength(101);
    expect(path[0]).toEqual(START);
    expect(dist(path[100], MINIMUM)).toBeLessThan(0.05);
  });

  it('ends farther from the minimum than it started at lr 1.1', () => {
    const path = run(START, 1.1, 100);
    expect(dist(path[100], MINIMUM)).toBeGreaterThan(dist(START, MINIMUM));
  });

  it('moves less than 10% of the distance in 100 steps at lr 0.001', () => {
    const path = run(START, 0.001, 100);
    expect(dist(path[100], START)).toBeLessThan(0.1 * dist(START, MINIMUM));
  });
});

describe('describeRun', () => {
  it('calls a good learning rate settling', () => {
    expect(describeRun(run(START, 0.1, 100))).toBe('settling');
  });

  it('calls a learning rate that blows up overshooting', () => {
    expect(describeRun(run(START, 1.1, 100))).toBe('overshooting');
  });

  it('calls a learning rate that bounces forever overshooting', () => {
    expect(describeRun(run(START, 1.0, 100))).toBe('overshooting');
  });

  it('calls a tiny learning rate slow', () => {
    expect(describeRun(run(START, 0.001, 100))).toBe('slow');
  });
});
