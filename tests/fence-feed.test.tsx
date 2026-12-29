import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FenceFeed } from '@/components/lesson/FenceFeed';
import { feed } from '@/lib/fence';
import ref from './fixtures/fence-ref.json';

describe('fence feed', () => {
  it('agrees with the reference in Python', () => {
    expect(ref).toHaveLength(200);
    for (const [c, u, h, mix, page, comments, useful, hides] of ref as [number, number, number, boolean, number[], number, number, number][]) {
      const r = feed(c, u, h, mix);
      expect(r.page).toEqual(page);
      expect(r.comments).toBeCloseTo(comments, 9);
      expect(r.useful).toBeCloseTo(useful, 9);
      expect(r.hides).toBeCloseTo(hides, 9);
    }
  });
  it('can reach all three goals', () => {
    render(<FenceFeed />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('full of quarrels');
    fireEvent.change(screen.getByLabelText('Will find it useful'), { target: { value: '1' } });
    expect(verdict()).toContain('Useful, but quiet');
    fireEvent.change(screen.getByLabelText('Will hide it'), { target: { value: '2' } });
    fireEvent.click(screen.getByRole('checkbox'));
    expect(verdict()).toContain('All three goals reached');
  });
});
