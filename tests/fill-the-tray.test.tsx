import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FillTheTray } from '@/components/lesson/FillTheTray';
import { serve } from '@/lib/fillthetray';
import ref from './fixtures/fillthetray-ref.json';

describe('fill the tray', () => {
  it('agrees with a simulation that goes from event to event', () => {
    expect(ref).toHaveLength(27);
    for (const o of ref) {
      const r = serve(o.rate, o.size, o.wait);
      expect(r.mid).toBeCloseTo(o.mid, 4);
      expect(r.p99).toBeCloseTo(o.p99, 4);
      expect(r.busy).toBeCloseTo(o.busy, 4);
    }
  });
  it('drowns one by one, and is saved by collecting', () => {
    render(<FillTheTray />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('longer and longer');
    fireEvent.click(screen.getByLabelText('32'));
    expect(verdict()).toContain('hardly any reserve');
    fireEvent.click(screen.getByLabelText('40 ms'));
    expect(verdict()).toContain('Too slow');
    fireEvent.click(screen.getByLabelText('8'));
    expect(verdict()).toContain('still room');
  });
});
