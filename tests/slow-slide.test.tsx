import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SlowSlide } from '@/components/lesson/SlowSlide';
import { year, type Compare } from '@/lib/slowslide';
import ref from './fixtures/slowslide-ref.json';

describe('slow slide', () => {
  it('agrees with the reference in Python', () => {
    expect(ref).toHaveLength(8);
    for (const r of ref) {
      const y = year(r.compare as Compare, r.tolerance);
      expect(y[11].quality).toBeCloseTo(r.end, 9);
      expect(y.filter((x) => !x.let)).toHaveLength(r.stopped);
      expect(y.filter((x) => !x.let && x.real > 0)).toHaveLength(r.good);
    }
  });
  it('slides with the version before, and holds with a fixed point', () => {
    render(<SlowSlide />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('85.4% at the end of the year, 4.6 points lost. 1 of 12 releases stopped.');
    fireEvent.click(screen.getByLabelText(/fixed point/));
    expect(verdict()).toContain('88.1% at the end of the year, 1.9 points lost. 7 of 12 releases stopped, 2 of them');
  });
});
