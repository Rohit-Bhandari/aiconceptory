// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { SlopeExplorer } from '@/components/lesson/SlopeExplorer';

afterEach(cleanup);

const text = (id: string) => screen.getByTestId(id).textContent ?? '';
const status = () => screen.getByRole('status').textContent ?? '';

describe('SlopeExplorer', () => {
  it('starts on x³ − 3x at x = 1.2 with the values Python gives for h = 0.5', () => {
    render(<SlopeExplorer />);
    expect(text('exact')).toBe('1.32');
    expect(text('central')).toBe('1.57');
    expect(text('forward')).toBe('3.37');
    expect(status()).toMatch(/positive/);
  });

  it('closes in on the exact slope as h shrinks', () => {
    render(<SlopeExplorer />);
    fireEvent.click(screen.getByRole('button', { name: '0.01' }));
    expect(text('central')).toBe('1.3201');
    expect(text('forward')).toBe('1.3561');
  });

  it('explains the vanishing gradient for the sigmoid', () => {
    render(<SlopeExplorer />);
    fireEvent.click(screen.getByRole('button', { name: 'sigmoid σ(x)' }));
    fireEvent.change(screen.getByLabelText(/^x =/), { target: { value: '0' } });
    expect(text('exact')).toBe('0.25');
    expect(status()).toMatch(/vanishing/);
  });

  it('reports no slope at the ReLU corner', () => {
    render(<SlopeExplorer />);
    fireEvent.click(screen.getByRole('button', { name: 'ReLU max(0, x)' }));
    fireEvent.click(screen.getByRole('button', { name: 'Go to the corner, x = 0' }));
    expect(text('exact')).toBe('none (a corner)');
    expect(text('central')).toBe('0.5');
    expect(status()).toMatch(/PyTorch simply uses 0/);
  });

  it('marks the chosen function and step as pressed', () => {
    render(<SlopeExplorer />);
    fireEvent.click(screen.getByRole('button', { name: 'sin x' }));
    expect(screen.getByRole('button', { name: 'sin x' }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('button', { name: '0.5' }).getAttribute('aria-pressed')).toBe('true');
  });
});
