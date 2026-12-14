// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { EigenExplorer } from '@/components/lesson/EigenExplorer';

afterEach(cleanup);

const text = (id: string) => screen.getByTestId(id).textContent ?? '';
const status = () => screen.getByRole('status').textContent ?? '';

describe('EigenExplorer', () => {
  it('starts with [[3, 1], [0, 2]], NumPy’s eigenvalues and singular values, and v off the eigen lines', () => {
    render(<EigenExplorer />);
    expect(text('eigen')).toBe('λ₁ = 3, λ₂ = 2');
    expect(text('singular')).toBe('σ₁ = 3.26, σ₂ = 1.84');
    expect(status()).toMatch(/not an eigenvector/);
  });

  it('snapping to an eigenvector lines v and M v up and reports λ', () => {
    render(<EigenExplorer />);
    fireEvent.click(screen.getByRole('button', { name: 'Snap to eigenvector 2' }));
    expect(status()).toMatch(/is an eigenvector/);
    expect(status()).toMatch(/λ = 2/);
    fireEvent.click(screen.getByRole('button', { name: 'Snap to eigenvector 1' }));
    expect(status()).toMatch(/λ = 3/);
    expect(text('mv')).toBe('(3, 0)');
  });

  it('reports a flip for a negative eigenvalue', () => {
    render(<EigenExplorer />);
    fireEvent.click(screen.getByRole('button', { name: 'Stretch and flip' }));
    fireEvent.click(screen.getByRole('button', { name: 'Snap to eigenvector 2' }));
    expect(status()).toMatch(/flips and scales it, by λ = -0.69/);
  });

  it('finds no eigenvector for a rotation, but singular values of 1', () => {
    render(<EigenExplorer />);
    fireEvent.click(screen.getByRole('button', { name: 'Rotate 90°' }));
    expect(text('eigen')).toMatch(/complex/);
    expect(text('singular')).toBe('σ₁ = 1, σ₂ = 1');
    expect(screen.queryByRole('button', { name: /Snap/ })).toBeNull();
    expect(status()).toMatch(/every direction is turned/);
  });

  it('offers one direction for a shear', () => {
    render(<EigenExplorer />);
    fireEvent.click(screen.getByRole('button', { name: 'Shear' }));
    expect(text('eigen')).toMatch(/only one direction/);
    expect(screen.getAllByRole('button', { name: /Snap/ })).toHaveLength(1);
  });

  it('follows the slider', () => {
    render(<EigenExplorer />);
    fireEvent.change(screen.getByLabelText(/Direction of v/), { target: { value: '0' } });
    expect(status()).toMatch(/λ = 3/);
  });
});
