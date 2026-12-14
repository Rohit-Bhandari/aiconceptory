// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ClusterExplorer } from '@/components/lesson/ClusterExplorer';
import { PCAExplorer } from '@/components/lesson/PCAExplorer';
import { IsolationExplorer } from '@/components/lesson/IsolationExplorer';

afterEach(cleanup);
const text = (id: string) => screen.getByTestId(id).textContent ?? '';
const status = () => screen.getByRole('status').textContent ?? '';

describe('ClusterExplorer', () => {
  it('steps k-means to the three blobs from a k-means++ start', () => {
    render(<ClusterExplorer />);
    expect(text('wcss')).toBe('–');
    fireEvent.click(screen.getByRole('button', { name: 'Step' }));
    expect(status()).toMatch(/nearest centre/);
    fireEvent.click(screen.getByRole('button', { name: 'Run to the end' }));
    expect(status()).toMatch(/Converged/);
    expect(text('wcss')).toBe('96.3');
  });

  it('gets stuck from a bad start', () => {
    render(<ClusterExplorer />);
    fireEvent.change(screen.getByLabelText('Start'), { target: { value: 'first' } });
    fireEvent.click(screen.getByRole('button', { name: 'Run to the end' }));
    expect(text('wcss')).toBe('535.1');
    expect(status()).toMatch(/poor local minimum/);
  });

  it('DBSCAN finds the two moons that k-means splits badly', () => {
    render(<ClusterExplorer />);
    fireEvent.click(screen.getByLabelText('Two moons'));
    fireEvent.click(screen.getByLabelText('DBSCAN'));
    expect(text('db-clusters')).toBe('2');
    expect(text('db-noise')).toBe('0');
    fireEvent.change(screen.getByLabelText(/Radius/), { target: { value: '0.5' } });
    expect(text('db-clusters')).toBe('10');
    expect(text('db-noise')).toBe('3');
  });
});

describe('PCAExplorer', () => {
  it('starts on the horizontal axis and jumps to PC1', () => {
    render(<PCAExplorer />);
    expect(text('deg')).toBe('0°');
    const start = parseFloat(text('kept'));
    fireEvent.click(screen.getByRole('button', { name: 'Jump to PC1' }));
    expect(text('kept')).toBe('94.2%');
    expect(start).toBeLessThan(94.2);
    expect(status()).toMatch(/first principal component/);
  });
});

describe('IsolationExplorer', () => {
  it('isolates an unusual point in fewer cuts than a typical one', () => {
    render(<IsolationExplorer />);
    const oddAvg = parseFloat(text('avg'));
    const oddScore = parseFloat(text('score'));
    fireEvent.change(screen.getByLabelText('Point'), { target: { value: '0' } });
    expect(parseFloat(text('avg'))).toBeGreaterThan(2 * oddAvg);
    expect(parseFloat(text('score'))).toBeLessThan(oddScore);
    expect(status()).toMatch(/typical point/);
  });
});
