// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { LowRankExplorer } from '@/components/lesson/LowRankExplorer';

afterEach(cleanup);

const text = (id: string) => screen.getByTestId(id).textContent ?? '';

describe('LowRankExplorer', () => {
  it('starts at k = 5 with the storage and error NumPy gives', () => {
    render(<LowRankExplorer />);
    expect(text('stored')).toBe('645');
    expect(text('stored-pct')).toBe('16%');
    expect(text('error')).toBe('8.4%');
  });

  it('reports an exact rebuild once k reaches the rank', () => {
    render(<LowRankExplorer />);
    fireEvent.change(screen.getByLabelText(/Pieces kept/), { target: { value: '23' } });
    expect(text('error')).toBe('0.0%');
    expect(screen.getByRole('status').textContent).toMatch(/rank 23/);
  });

  it('shows more error with fewer pieces', () => {
    render(<LowRankExplorer />);
    fireEvent.change(screen.getByLabelText(/Pieces kept/), { target: { value: '1' } });
    expect(text('error')).toBe('31.1%');
    expect(text('stored')).toBe('129');
  });
});
