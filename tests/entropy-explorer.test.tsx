// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { EntropyExplorer } from '@/components/lesson/EntropyExplorer';

afterEach(cleanup);
const text = (id: string) => screen.getByTestId(id).textContent ?? '';
const status = () => screen.getByRole('status').textContent ?? '';

describe('EntropyExplorer', () => {
  it('starts with the values SciPy gives for p and q', () => {
    render(<EntropyExplorer />);
    expect(text('h')).toBe('1.750 bits');
    expect(text('ce')).toBe('1.918 bits');
    expect(text('kl')).toBe('0.168 bits');
    expect(text('kl-rev')).toBe('0.143 bits');
    expect(status()).toMatch(/not a distance/);
  });

  it('gives zero KL when the model matches', () => {
    render(<EntropyExplorer />);
    fireEvent.click(screen.getByRole('button', { name: 'Model matches the truth' }));
    expect(text('kl')).toBe('0.000 bits');
    expect(text('ce')).toBe(text('h'));
  });

  it('blows up when the model rules out an outcome', () => {
    render(<EntropyExplorer />);
    fireEvent.click(screen.getByRole('button', { name: 'Model rules out D' }));
    expect(text('kl')).toBe('∞ bits');
    expect(status()).toMatch(/infinite/);
  });

  it('reduces to −log q(true) for a one-hot label', () => {
    render(<EntropyExplorer />);
    fireEvent.click(screen.getByRole('button', { name: 'A single label (one-hot)' }));
    expect(text('h')).toBe('0.000 bits');
    expect(text('ce')).toBe('0.515 bits');
  });

  it('follows the sliders', () => {
    render(<EntropyExplorer />);
    fireEvent.click(screen.getByRole('button', { name: 'Uniform model' }));
    expect(text('kl')).toBe('0.250 bits');
    fireEvent.change(screen.getByLabelText('p weight for A'), { target: { value: '12.5' } });
    fireEvent.change(screen.getByLabelText('p weight for B'), { target: { value: '12.5' } });
    // p is now uniform too (all weights 12.5), so the model is perfect.
    expect(text('kl')).toBe('0.000 bits');
  });
});
