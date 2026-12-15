// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Explorer, type ContrastiveData } from '@/components/lesson/ContrastiveExplorer';
import { clipLoss, infoNCE, infoNCEGrad, negativeKind, softmax, tripletLoss, unitDistance } from '@/lib/contrastive';
import raw from '@/lib/data/contrastive-batch.json';
import ref from './fixtures/contrastive-ref.json';

// Reference: tests/fixtures/contrastive-ref.json, PyTorch's F.cross_entropy (with autograd) and the triplet loss
// on the same stored similarities (scratchpad export64.py, which also checks nn.TripletMarginLoss).
const data = raw as ContrastiveData;
const R = ref as {
  taus: number[];
  rows: Record<string, number[]>;
  clip: Record<string, number>;
  grad: Record<string, number[]>;
  triplet: Record<string, number[][]>;
};

afterEach(cleanup);

describe('contrastive losses match PyTorch', () => {
  it('InfoNCE per row, CLIP loss and the gradient, at six temperatures', () => {
    for (const tau of R.taus) {
      const k = String(tau);
      data.sims.forEach((row, i) => expect(infoNCE(row, i, tau)).toBeCloseTo(R.rows[k][i], 10));
      expect(clipLoss(data.sims, tau)).toBeCloseTo(R.clip[k], 10);
      infoNCEGrad(data.sims[0], 0, tau).forEach((g, j) => expect(g).toBeCloseTo(R.grad[k][j], 8));
    }
  });

  it('softmax sums to 1 and stays finite at a very low temperature', () => {
    const p = softmax(data.sims[3], 0.001);
    expect(p.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12);
    expect(p.every(Number.isFinite)).toBe(true);
  });

  it('triplet losses from cosine similarities, for three margins', () => {
    for (const m of [0.1, 0.2, 0.5]) {
      data.sims.forEach((row, i) => {
        const dAP = unitDistance(row[i]);
        const mine = row.map((s, j) => (j === i ? null : tripletLoss(dAP, unitDistance(s), m))).filter((v): v is number => v !== null);
        mine.forEach((v, j) => expect(v).toBeCloseTo(R.triplet[String(m)][i][j], 10));
      });
    }
    expect(negativeKind(0.5, 0.4, 0.2)).toBe('hard');
    expect(negativeKind(0.5, 0.6, 0.2)).toBe('semi-hard');
    expect(negativeKind(0.5, 0.8, 0.2)).toBe('easy');
  });
});

describe('ContrastiveExplorer widget', () => {
  beforeAll(() => {
    HTMLCanvasElement.prototype.getContext = (() => null) as never;
  });

  it('shows the row loss and the batch loss, and reacts to temperature, anchor and margin', () => {
    render(<Explorer data={data} />);
    expect(screen.getByTestId('tau').textContent).toBe('0.1');
    expect(screen.getByTestId('row-loss').textContent).toBe(R.rows['0.1'][0].toFixed(3));
    expect(screen.getByTestId('clip-loss').textContent).toBe(R.clip['0.1'].toFixed(3));

    const slider = screen.getByRole('slider', { name: /Temperature/ });
    fireEvent.change(slider, { target: { value: '0' } });
    expect(screen.getByTestId('tau').textContent).toBe('0.02');
    expect(screen.getByRole('status').textContent).toMatch(/softmax is sharp/);
    const sharp = Number(screen.getByTestId('hardest-share').textContent!.replace('%', ''));
    fireEvent.change(slider, { target: { value: '10' } });
    expect(screen.getByRole('status').textContent).toMatch(/softmax is flat/);
    expect(Number(screen.getByTestId('hardest-share').textContent!.replace('%', ''))).toBeLessThan(sharp);

    fireEvent.change(screen.getByLabelText('Anchor'), { target: { value: '5' } });
    expect(screen.getByTestId('row-loss').textContent).toBe(R.rows['1'][5].toFixed(3));
    fireEvent.click(screen.getByLabelText('0.5'));
    const losses = R.triplet['0.5'][5];
    const mean = losses.reduce((a, b) => a + b, 0) / losses.length;
    expect(screen.getByTestId('triplet').textContent).toContain(`Mean triplet loss ${mean.toFixed(3)}`);
  });
});
