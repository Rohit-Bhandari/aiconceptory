// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ThresholdExplorer } from '@/components/lesson/ThresholdExplorer';
import { RankingCalculator } from '@/components/lesson/RankingCalculator';

afterEach(cleanup);
const text = (id: string) => screen.getByTestId(id).textContent ?? '';
const status = () => screen.getByRole('status').textContent ?? '';

describe('ThresholdExplorer', () => {
  it('starts at 10% positives with the SciPy values', () => {
    render(<ThresholdExplorer />);
    expect(text('precision')).toBe('0.326');
    expect(text('recall')).toBe('0.691');
    expect(text('tp')).toBe('691 TP');
    expect(text('roc-title')).toBe('ROC curve · AUC 0.856');
    expect(screen.queryByTestId('cost')).toBeNull();
  });

  it('in imbalance mode starts at 1% positives: precision collapses, ROC-AUC does not', () => {
    render(<ThresholdExplorer focus="imbalance" />);
    expect(text('precision')).toBe('0.042');
    expect(text('roc-title')).toBe('ROC curve · AUC 0.856');
    expect(status()).toMatch(/false alarms/);
  });

  it('jumps to the cost-optimal threshold', () => {
    render(<ThresholdExplorer focus="imbalance" />);
    fireEvent.click(screen.getByRole('button', { name: 'Go to the cheapest threshold' }));
    expect(text('cost')).toMatch(/cheapest possible/);
    expect(text('prob')).toMatch(/^0\.0/);
  });

  it('warns that accuracy is misleading when it falls below flagging nobody', () => {
    render(<ThresholdExplorer />);
    fireEvent.change(screen.getByLabelText(/Threshold/), { target: { value: '0' } });
    expect(status()).toMatch(/wrong yardstick/);
  });
});

describe('RankingCalculator', () => {
  it('starts with the scikit-learn values for NDCG@5 and average precision', () => {
    render(<RankingCalculator />);
    expect(text('ndcg')).toBe('0.699');
    expect(text('ap')).toBe('0.808');
    expect(text('rr')).toBe('1.000');
  });

  it('the ideal order scores 1, and burying the best item lowers NDCG', () => {
    render(<RankingCalculator />);
    fireEvent.click(screen.getByRole('button', { name: 'Ideal order' }));
    expect(text('ndcg')).toBe('1.000');
    fireEvent.click(screen.getByRole('button', { name: 'Best item last' }));
    expect(Number(text('ndcg'))).toBeLessThan(1);
  });

  it('moving and regrading items updates the metrics', () => {
    render(<RankingCalculator />);
    fireEvent.change(screen.getByLabelText('Grade of item A'), { target: { value: '0' } });
    expect(text('rr')).toBe('0.500'); // first relevant item is now B, at position 2
    fireEvent.click(screen.getByRole('button', { name: 'Move item A down' }));
    expect(text('rr')).toBe('1.000');
  });
});
