// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { VectorExplorer } from '@/components/lesson/VectorExplorer';

afterEach(cleanup);

const text = (id: string) => screen.getByTestId(id).textContent;
const status = () => screen.getByRole('status').textContent ?? '';

describe('VectorExplorer', () => {
  it('starts with a = (3, 1) and b = (1, 2), matching NumPy', () => {
    render(<VectorExplorer />);
    expect(text('dot')).toBe('5');
    expect(text('cos')).toBe('0.71');
    expect(text('shadow')).toBe('1.58');
    expect(status()).toMatch(/positive/);
  });

  it('shows a zero dot product for vectors at right angles', () => {
    render(<VectorExplorer />);
    fireEvent.click(screen.getByRole('button', { name: 'At right angles' }));
    expect(text('dot')).toBe('0');
    expect(text('cos')).toBe('0');
    expect(status()).toMatch(/right angles/);
  });

  it('shows a negative dot product and shadow for opposite vectors', () => {
    render(<VectorExplorer />);
    fireEvent.click(screen.getByRole('button', { name: 'Opposite' }));
    expect(Number(text('dot'))).toBeLessThan(0);
    expect(Number(text('shadow'))).toBeLessThan(0);
    expect(status()).toMatch(/negative/);
  });

  it('doubling b doubles the dot product but leaves the cosine alone', () => {
    render(<VectorExplorer />);
    fireEvent.click(screen.getByRole('button', { name: 'Double b' }));
    expect(text('dot')).toBe('10');
    expect(text('cos')).toBe('0.71');
    expect(screen.getByLabelText('b x')).toHaveProperty('value', '2');
    // (2, 4) doubled would leave the grid, so the button turns off.
    expect((screen.getByRole('button', { name: 'Double b' }) as HTMLButtonElement).disabled).toBe(true);
  });

  it('updates from typed coordinates and handles a zero vector', () => {
    render(<VectorExplorer />);
    fireEvent.change(screen.getByLabelText('a x'), { target: { value: '0' } });
    fireEvent.change(screen.getByLabelText('a y'), { target: { value: '0' } });
    expect(text('dot')).toBe('0');
    expect(text('cos')).toBe('undefined');
    expect(status()).toMatch(/zero length/);
  });
});
