// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { SplitExplorer } from '@/components/lesson/SplitExplorer';
import { OverfitExplorer } from '@/components/lesson/OverfitExplorer';

afterEach(cleanup);
const status = () => screen.getByRole('status').textContent ?? '';
const leakRows = () =>
  within(screen.getByTestId('leaks'))
    .getAllByRole('row')
    .map((r) => within(r).getAllByRole('cell').map((c) => c.textContent));

describe('SplitExplorer', () => {
  it('starts on 4-fold K-fold, where the first fold trains on the future and shares 4 customers', () => {
    render(<SplitExplorer />);
    expect(leakRows()).toHaveLength(4);
    expect(leakRows()[0]).toEqual(['1', '6', '4']);
    expect(status()).toMatch(/optimistic/);
  });

  it('a time series split never trains on the future', () => {
    render(<SplitExplorer />);
    fireEvent.click(screen.getByRole('radio', { name: 'Time series split' }));
    for (const r of leakRows()) expect(r[1]).toBe('0');
    expect(status()).toMatch(/only on the past/);
  });

  it('group K-fold never shares a customer, and the fold count follows the slider', () => {
    render(<SplitExplorer />);
    fireEvent.click(screen.getByRole('radio', { name: 'Group K-fold' }));
    fireEvent.change(screen.getByLabelText(/Folds/), { target: { value: '3' } });
    expect(leakRows()).toHaveLength(3);
    for (const r of leakRows()) expect(r[2]).toBe('0');
  });
});

describe('OverfitExplorer', () => {
  const text = (id: string) => screen.getByTestId(id).textContent ?? '';

  it('starts at degree 3 with the NumPy errors', () => {
    render(<OverfitExplorer />);
    expect(text('train-mse')).toBe('0.039');
    expect(text('val-mse')).toBe('0.090');
    expect(status()).toMatch(/good balance/);
  });

  it('labels degree 1 as underfitting and degree 12 as overfitting', () => {
    render(<OverfitExplorer />);
    fireEvent.click(screen.getByRole('button', { name: 'Too simple (degree 1)' }));
    expect(status()).toMatch(/Underfitting/);
    fireEvent.click(screen.getByRole('button', { name: 'Too flexible (degree 12)' }));
    expect(text('train-mse')).toBe('0.006');
    expect(text('val-mse')).toBe('7.6e+4');
    expect(status()).toMatch(/Overfitting/);
  });

  it('a ridge penalty rescues degree 12', () => {
    render(<OverfitExplorer />);
    fireEvent.click(screen.getByRole('button', { name: 'Degree 12 with ridge' }));
    expect(text('val-mse')).toBe('0.118');
    expect(status()).toMatch(/good balance/);
  });
});
