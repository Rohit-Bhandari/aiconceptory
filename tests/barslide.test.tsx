import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { BarSlide } from '@/components/lesson/BarSlide';
import { evening, type Counter } from '@/lib/barslide';
import ref from './fixtures/barslide-ref.json';

afterEach(cleanup);
describe('BarSlide', () => {
  it('matches the independent simulation for every setting', () => {
    for (const [k, [share, hit, first]] of Object.entries(ref) as [string, [number, number, number[]]][]) {
      const [c, w, f] = k.split('-');
      const r = evening({ counter: c as Counter, width: Number(w), measured: f[0] === '1', watch: f[1] === '1' });
      expect(r.share).toBeCloseTo(share, 10);
      expect(r.hit).toBeCloseTo(hit, 10);
      first.forEach((e, i) => expect(r.ends[i]).toBeCloseTo(e, 6));
    }
  });
  it('fails on the wet counter, and copes with both remedies', () => {
    render(<BarSlide />);
    const real = () => screen.getByTestId('real').textContent;
    expect(real()).toBe('100%');
    fireEvent.click(screen.getByLabelText('wet'));
    expect(real()).toBe('0%');
    const [measured, watch] = screen.getAllByRole('checkbox');
    fireEvent.click(measured);
    expect(real()).toBe('100%');
    fireEvent.click(measured);
    fireEvent.click(watch);
    expect(real()).toBe('0%');
    fireEvent.change(screen.getByRole('slider'), { target: { value: '60' } });
    expect(real()).toBe('100%');
  });
});
