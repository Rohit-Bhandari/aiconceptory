import { describe, expect, it } from 'vitest';
import data from '@/lib/data/svd-image.json';
import { numericalRank, reconstruct, relativeError, storedNumbers, type SvdImage } from '@/lib/lowrank';

const img = data as SvdImage;

// Reference values from NumPy 2.2 on the same 64 × 64 image.
describe('low-rank image', () => {
  it('has the expected size and rank', () => {
    expect(img.pixels).toHaveLength(64 * 64);
    expect(img.s).toHaveLength(64);
    expect(numericalRank(img.s)).toBe(23);
  });

  it.each([
    [1, 0.311277, 118.501],
    [5, 0.083589, 198.333],
    [10, 0.035188, 200.419],
    [20, 0.006913, 199.999],
  ])('rank %i matches NumPy', (k, err, pixel) => {
    expect(relativeError(img.s, k)).toBeCloseTo(err, 5);
    expect(reconstruct(img, k)[40 * 64 + 20]).toBeCloseTo(pixel, 1);
  });

  it('rebuilds the image exactly once all non-zero singular values are used', () => {
    const full = reconstruct(img, 32);
    let worst = 0;
    full.forEach((v, i) => (worst = Math.max(worst, Math.abs(v - img.pixels[i]))));
    expect(worst).toBeLessThan(0.5);
    expect(relativeError(img.s, 23)).toBeLessThan(1e-6);
  });

  it('gets more accurate as k grows', () => {
    for (let k = 1; k < 32; k++) expect(relativeError(img.s, k + 1)).toBeLessThanOrEqual(relativeError(img.s, k));
  });

  it('counts stored numbers as k(m + n + 1)', () => {
    expect(storedNumbers(10, 64, 64)).toBe(1290);
  });
});
