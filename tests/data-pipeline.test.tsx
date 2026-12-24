// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { DataPipeline, STEPS } from '@/components/lesson/DataPipeline';

afterEach(cleanup);

describe('DataPipeline', () => {
  it('shows the amounts reported in the FineWeb paper, always shrinking', () => {
    const left = STEPS.flatMap((s) => (s.left === undefined ? [] : [s.left]));
    expect(left).toEqual([36, 20, 15, 1.3]);
    expect(left).toEqual([...left].sort((a, b) => b - a));
    expect(1 - left[3] / left[2]).toBeGreaterThan(0.9);
  });
  it('switches step', () => {
    render(<DataPipeline />);
    expect(screen.getByTestId('step').textContent).toContain('blocklist');
    const b = screen.getByRole('button', { name: '5. Remove near-copies' });
    fireEvent.click(b);
    expect(b.getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByTestId('step').textContent).toContain('Mirrors');
  });
});
