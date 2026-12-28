import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BrokenBikes } from '@/components/lesson/BrokenBikes';
import { learned, type Source, type Unknown } from '@/lib/brokenbikes';
import ref from './fixtures/brokenbikes-ref.json';

describe('broken bikes', () => {
  it('agrees with the reference in Python', () => {
    expect(ref).toHaveLength(16);
    for (const r of ref) {
      const got = learned(r.source as Source, r.unknown as Unknown, r.days as 1 | 14);
      for (const row of got.rows) expect(row.share).toBeCloseTo(r.share[row.id], 9);
      expect(got.first).toEqual(r.first);
      expect(got.found).toBe(r.found);
    }
  });
  it('shows what each kind of label hides', () => {
    render(<BrokenBikes />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    fireEvent.click(screen.getByLabelText('brought back within 2 minutes'));
    expect(verdict()).toContain('bikes in the centre first');
    fireEvent.click(screen.getByLabelText('are left out'));
    expect(verdict()).toContain('edge of town');
    fireEvent.click(screen.getByLabelText(/bikes that we sent/));
    expect(verdict()).toContain('cannot tell them apart');
  });
});
