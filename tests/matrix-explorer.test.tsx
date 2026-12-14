// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MatrixExplorer } from '@/components/lesson/MatrixExplorer';

afterEach(cleanup);

const text = (id: string) => screen.getByTestId(id).textContent;
const status = () => screen.getByRole('status').textContent ?? '';

describe('MatrixExplorer', () => {
  it('starts with M = [[2, 1], [1, 3]] and x = (1, 1), matching NumPy', () => {
    render(<MatrixExplorer />);
    expect(text('mx')).toBe('(3, 4)');
    expect(text('det')).toBe('5');
    expect(text('rank')).toBe('2');
    expect(status()).toMatch(/multiplied by 5/);
  });

  it('recomputes when an entry or x changes', () => {
    render(<MatrixExplorer />);
    fireEvent.change(screen.getByLabelText('x, second entry'), { target: { value: '2' } });
    expect(text('mx')).toBe('(4, 7)');
    fireEvent.change(screen.getByLabelText('row 1, column 2'), { target: { value: '0' } });
    expect(text('det')).toBe('6');
  });

  it('reports rank 1 and no inverse when the plane is squashed onto a line', () => {
    render(<MatrixExplorer />);
    fireEvent.click(screen.getByRole('button', { name: 'Squash onto a line' }));
    expect(text('det')).toBe('0');
    expect(text('rank')).toBe('1');
    expect(status()).toMatch(/one line/);
    expect(screen.getByLabelText('row 2, column 1')).toHaveProperty('value', '0.5');
  });

  it('flags the flip for a mirror and keeps areas for a rotation', () => {
    render(<MatrixExplorer />);
    fireEvent.click(screen.getByRole('button', { name: 'Mirror' }));
    expect(text('det')).toBe('-1');
    expect(status()).toMatch(/flipped/);
    fireEvent.click(screen.getByRole('button', { name: 'Rotate 90°' }));
    expect(text('mx')).toBe('(-1, 1)');
    expect(status()).toMatch(/keep their size/);
  });
});
