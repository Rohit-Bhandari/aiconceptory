// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { KNNExplorer } from '@/components/lesson/KNNExplorer';
import { TreeExplorer } from '@/components/lesson/TreeExplorer';

afterEach(cleanup);
const text = (id: string) => screen.getByTestId(id).textContent ?? '';
const status = () => screen.getByRole('status').textContent ?? '';

describe('KNNExplorer', () => {
  it('starts at k = 1: perfect on training data, worse on new data', () => {
    render(<KNNExplorer />);
    expect(text('train-acc')).toBe('100.0%');
    expect(text('test-acc')).toMatch(/^81\.[23]%$/);
    expect(status()).toMatch(/its own nearest neighbour/);
  });

  it('k = 15 matches scikit-learn', () => {
    render(<KNNExplorer />);
    fireEvent.change(screen.getByLabelText(/Neighbours k/), { target: { value: '15' } });
    expect(text('train-acc')).toBe('87.0%');
    expect(text('test-acc')).toBe('86.0%');
  });

  it('shows the damage from unscaled features', () => {
    render(<KNNExplorer />);
    fireEvent.change(screen.getByLabelText(/Neighbours k/), { target: { value: '15' } });
    fireEvent.click(screen.getByLabelText(/20× larger units/));
    expect(text('test-acc')).toMatch(/^77\.[23]%$/);
    expect(status()).toMatch(/Standardise features/);
  });
});

describe('TreeExplorer', () => {
  it('starts at depth 2 with scikit-learn numbers and explains the root split', () => {
    render(<TreeExplorer />);
    expect(text('train-acc')).toBe('88.0%');
    expect(text('test-acc')).toMatch(/^84\.[23]%$/);
    expect(text('leaves')).toBe('4');
    expect(text('root-split')).toMatch(/feature 2 ≤ 4\.23: Gini 0\.500/);
  });

  it('a tree with no depth limit memorises the training data', () => {
    render(<TreeExplorer />);
    fireEvent.change(screen.getByLabelText(/Max depth/), { target: { value: '13' } });
    expect(text('train-acc')).toBe('100.0%');
    expect(text('test-acc')).toMatch(/^80\.[78]%$/);
    expect(text('leaves')).toBe('19');
    expect(status()).toMatch(/memorises noise/);
  });

  it('a forest of deep trees does better on new data than one deep tree', () => {
    render(<TreeExplorer />);
    fireEvent.change(screen.getByLabelText(/Max depth/), { target: { value: '13' } });
    fireEvent.click(screen.getByLabelText(/Random forest/));
    expect(parseFloat(text('test-acc'))).toBeGreaterThan(83);
    expect(status()).toMatch(/bootstrap sample/);
  });
});
