// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Explorer, type LatentData } from '@/components/lesson/LatentExplorer';
import { decode, loadLayer, normalSamples, type Layer } from '@/lib/latent-decoder';
import raw from '@/lib/data/latent-explorer.json';
import ref from './fixtures/latent-explorer-ref.json';

// Reference: tests/fixtures/latent-explorer-ref.json, the notebook's PyTorch decoders run in float64 on the
// same stored weights (scratchpad export65.py).
const data = raw as LatentData;
type Ref = Record<'ae' | 'vae', { z: number[][]; sum: number[]; sumsq: number[]; pixels: number[][]; pix_index: number[]; first: number[]; max_quant_error: number }>;
const R = ref as Ref;

afterEach(cleanup);

describe('latent decoder matches PyTorch', () => {
  for (const name of ['ae', 'vae'] as const) {
    it(`${name}: 12 latent points decode to the same images`, () => {
      const m = data.models[name];
      const layers = [loadLayer(m.layers[0]), loadLayer(m.layers[1])] as [Layer, Layer];
      expect(layers[0].in).toBe(2);
      expect(layers[1].out).toBe(784);
      const r = R[name];
      r.z.forEach((z, i) => {
        const out = decode(layers, z as [number, number]);
        expect(out.reduce((a, v) => a + v, 0)).toBeCloseTo(r.sum[i], 9);
        expect(out.reduce((a, v) => a + v * v, 0)).toBeCloseTo(r.sumsq[i], 9);
        r.pix_index.forEach((p, j) => expect(out[p]).toBeCloseTo(r.pixels[i][j], 12));
        if (i === 0) Array.from(out).forEach((v, p) => expect(v).toBeCloseTo(r.first[p], 12));
      });
      // Storing the large layer as int16 changes the decoded pixels by less than 0.001 (on a 0-1 scale).
      expect(r.max_quant_error).toBeLessThan(0.001);
    });
  }

  it('normal samples are reproducible and roughly standard normal', () => {
    expect(normalSamples(3, 1)).toEqual(normalSamples(3, 1));
    const s = normalSamples(4000, 7).flat();
    const mean = s.reduce((a, v) => a + v, 0) / s.length;
    const sd = Math.sqrt(s.reduce((a, v) => a + (v - mean) ** 2, 0) / s.length);
    expect(Math.abs(mean)).toBeLessThan(0.05);
    expect(Math.abs(sd - 1)).toBeLessThan(0.05);
  });
});

describe('LatentExplorer widget', () => {
  beforeAll(() => {
    HTMLCanvasElement.prototype.getContext = (() => null) as never;
  });

  it('switches models, moves the point with the keyboard and draws samples', () => {
    render(<Explorer data={data} />);
    expect(screen.getByRole('status').textContent).toMatch(/compact cloud around 0/);
    const map = screen.getByRole('img', { name: /Latent map of the VAE/ });
    fireEvent.keyDown(map, { key: 'ArrowRight' });
    fireEvent.keyDown(map, { key: 'ArrowUp' });
    const step = (data.models.vae.range / 20).toFixed(2);
    expect(screen.getByTestId('z').textContent).toBe(`z = (${step}, ${step})`);

    fireEvent.click(screen.getByRole('button', { name: /Draw 8 random points/ }));
    expect(screen.getByTestId('samples').querySelectorAll('canvas')).toHaveLength(8);

    fireEvent.click(screen.getByLabelText('Autoencoder'));
    expect(screen.getByRole('status').textContent).toMatch(/small dashed circles/);
    expect(screen.getByTestId('z').textContent).toBe('z = (0.00, 0.00)');
  });
});
