// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { LeastSquaresExplorer } from '@/components/lesson/LeastSquaresExplorer';
import { LogisticExplorer } from '@/components/lesson/LogisticExplorer';

afterEach(cleanup);
const text = (id: string) => screen.getByTestId(id).textContent ?? '';
const status = () => screen.getByRole('status').textContent ?? '';

describe('LeastSquaresExplorer', () => {
  it('starts with a flat line through the mean', () => {
    render(<LeastSquaresExplorer />);
    expect(text('sse-yours')).toBe('27.78');
    expect(text('sse-best')).toBe('0.66');
    expect(text('best-line')).toBe('y = 0.80x + 1.42');
    expect(status()).toMatch(/42\.2 times the smallest possible/);
  });

  it('snaps to the least-squares line', () => {
    render(<LeastSquaresExplorer />);
    fireEvent.click(screen.getByRole('button', { name: 'Snap to the best line' }));
    expect(text('sse-yours')).toBe('0.66');
    expect(text('r2')).toBe('0.976');
    expect(status()).toMatch(/This is the least-squares line/);
  });

  it('shows how one outlier drags the line', () => {
    render(<LeastSquaresExplorer />);
    fireEvent.click(screen.getByRole('button', { name: 'Add an outlier' }));
    expect(text('best-line')).toBe('y = 0.29x + 3.12');
    fireEvent.click(screen.getByRole('button', { name: 'Snap to the best line' }));
    expect(status()).toMatch(/supplies 61% of that area/);
  });
});

describe('LogisticExplorer', () => {
  it('starts at w = 1, midpoint 5 with the NumPy values', () => {
    render(<LogisticExplorer />);
    expect(text('logloss')).toBe('0.400');
    expect(text('mse')).toBe('0.137');
    expect(text('acc')).toBe('81%');
    expect(status()).toMatch(/studied 3\.3 hours and passed/);
    expect(status()).toMatch(/charges it 1\.87/);
  });

  it('trains to the scikit-learn answer', () => {
    render(<LogisticExplorer />);
    fireEvent.click(screen.getByRole('button', { name: 'Train to the end' }));
    expect(text('w')).toBe('0.99');
    expect(text('objective')).toMatch(/0\.3857/);
  });

  it('keeps growing on separable data without a penalty, and settles with one', () => {
    render(<LogisticExplorer />);
    fireEvent.change(screen.getByLabelText('Data'), { target: { value: 'separable' } });
    fireEvent.click(screen.getByRole('button', { name: 'Train 8 steps' }));
    const first = Number(text('w'));
    fireEvent.click(screen.getByRole('button', { name: 'Train 8 steps' }));
    expect(Number(text('w'))).toBeGreaterThan(first);
    expect(status()).toMatch(/no best answer/);
    fireEvent.change(screen.getByLabelText('L2 penalty λ'), { target: { value: '2' } });
    fireEvent.click(screen.getByRole('button', { name: 'Start again' }));
    fireEvent.click(screen.getByRole('button', { name: 'Train to the end' }));
    expect(text('w')).toBe('1.25');
  });
});
