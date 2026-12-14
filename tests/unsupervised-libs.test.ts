import { describe, expect, it } from 'vitest';
import { BLOBS, CLUSTER_MOONS, ISO_POINTS, PCA_CLOUD } from '@/lib/unsupervised-data';
import { dbscan, kmeans, kmeansPlusPlus } from '@/lib/clustering';
import { pca, varianceAlong } from '@/lib/pca2d';
import { c, isolatePoint, isolationForest } from '@/lib/isolation';
import { rng } from '@/lib/tree';
import ref from './fixtures/unsupervised-sklearn.json';

// Reference values from scikit-learn 1.7.2 (KMeans with a fixed init, n_init=1, algorithm="lloyd";
// DBSCAN; PCA; IsolationForest), made by the scratchpad script unsup_ref.py.

describe('k-means', () => {
  for (const [name, X] of [
    ['kmeans_blobs_good', BLOBS],
    ['kmeans_blobs_bad', BLOBS],
    ['kmeans_moons', CLUSTER_MOONS],
  ] as const) {
    it(`matches scikit-learn for ${name}`, () => {
      const r = ref[name];
      const out = kmeans([...X], r.init.map((i) => X[i]));
      expect(out.inertia).toBeCloseTo(r.inertia, 6);
      expect(out.labels).toEqual(r.labels);
      out.centres.forEach((cen, j) => {
        expect(cen[0]).toBeCloseTo(r.centres[j][0], 5);
        expect(cen[1]).toBeCloseTo(r.centres[j][1], 5);
      });
    });
  }

  it('gets stuck in a worse local minimum from a bad start', () => {
    expect(ref.kmeans_blobs_bad.inertia / ref.kmeans_blobs_good.inertia).toBeGreaterThan(5);
  });

  it('k-means++ spreads its starting centres across the three blobs', () => {
    const rand = rng(3);
    let good = 0;
    for (let t = 0; t < 50; t++) {
      const init = kmeansPlusPlus([...BLOBS], 3, rand);
      if (kmeans([...BLOBS], init).inertia < 100) good++;
    }
    expect(good).toBeGreaterThanOrEqual(45);
  });
});

describe('DBSCAN', () => {
  for (const [name, X] of [
    ['dbscan_moons', CLUSTER_MOONS],
    ['dbscan_moons_small', CLUSTER_MOONS],
    ['dbscan_blobs', BLOBS],
  ] as const) {
    it(`matches scikit-learn's labels for ${name}`, () => {
      const r = ref[name];
      const out = dbscan([...X], r.eps, r.min_samples);
      expect(out.labels).toEqual(r.labels);
      expect(out.clusters).toBe(r.n_clusters);
      expect(out.core.filter(Boolean).length).toBe(r.n_core);
    });
  }
});

describe('PCA in 2-D', () => {
  it('finds the same first component and explained variance as scikit-learn', () => {
    const p = pca([...PCA_CLOUD]);
    const [cx, cy] = ref.pca.components[0];
    expect(Math.abs(p.pc1[0] * cx + p.pc1[1] * cy)).toBeCloseTo(1, 8); // same direction up to sign
    expect(p.ratio[0]).toBeCloseTo(ref.pca.evr[0], 7);
    expect(p.values[0]).toBeCloseTo(ref.pca.var[0], 6);
    expect(p.values[1]).toBeCloseTo(ref.pca.var[1], 6);
  });

  it('PC1 is the direction of greatest projected variance', () => {
    const p = pca([...PCA_CLOUD]);
    for (let a = 0; a < Math.PI; a += 0.05) expect(varianceAlong([...PCA_CLOUD], a)).toBeLessThanOrEqual(p.values[0] + 1e-9);
    expect(varianceAlong([...PCA_CLOUD], p.angle)).toBeCloseTo(p.values[0], 10);
  });

  it('follows the feature with the biggest units when features are not scaled', () => {
    const p = pca(PCA_CLOUD.map(([x, y]) => [x, y * 10] as [number, number]));
    const [cx, cy] = ref.pca_stretched.components[0];
    expect(Math.abs(p.pc1[0] * cx + p.pc1[1] * cy)).toBeCloseTo(1, 8);
    expect(p.ratio[0]).toBeCloseTo(ref.pca_stretched.evr[0], 7);
  });
});

describe('isolation forest', () => {
  it('uses the same normaliser c(n) as scikit-learn', () => {
    expect(c(74)).toBeCloseTo(ref.c['74'], 10);
    expect(c(256)).toBeCloseTo(ref.c['256'], 10);
    expect(c(2)).toBe(1);
  });

  it('gives the four planted anomalies the top scores, like scikit-learn', () => {
    const { scores } = isolationForest([...ISO_POINTS], 500, 256, 7);
    const top4 = scores.map((s, i) => [s, i]).sort((a, b) => b[0] - a[0]).slice(0, 4).map((p) => p[1]).sort();
    expect(top4).toEqual([...ref.iso.top4].sort());
    const normal = scores.slice(0, -4).sort((a, b) => a - b);
    expect(normal[Math.floor(normal.length / 2)]).toBeCloseTo(ref.iso.median_normal, 1);
    scores.slice(-4).forEach((s, k) => expect(s).toBeCloseTo(ref.iso.scores_odd[k], 1));
  });

  it('isolates an unusual point in fewer cuts than a typical one', () => {
    const bounds: [number, number, number, number] = [0, 0, 10, 10];
    let odd = 0;
    let typical = 0;
    for (let s = 1; s <= 200; s++) {
      odd += isolatePoint([...ISO_POINTS], 70, s, bounds).length;
      typical += isolatePoint([...ISO_POINTS], 0, s, bounds).length;
    }
    expect(odd / 200).toBeLessThan(typical / 200 / 2);
  });
});
