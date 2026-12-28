import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { NapkinMath } from '@/components/lesson/NapkinMath';
import { napkin, type Model } from '@/lib/napkinmath';
import ref from './fixtures/napkinmath-ref.json';

describe('napkin math', () => {
  it('agrees with the reference in Python', () => {
    expect(ref).toHaveLength(108);
    for (const { people, peak, written, days, model, ...want } of ref) {
      const got = napkin({ people, peak, written, days, model: model as Model });
      for (const k of Object.keys(want) as (keyof typeof want)[]) expect(got[k] / want[k]).toBeCloseTo(1, 9);
    }
  });
  it('shows which number changes the design', () => {
    render(<NapkinMath />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('pays for itself');
    fireEvent.click(screen.getByLabelText(/thinks first/));
    expect(verdict()).toContain('costs more than');
    fireEvent.click(screen.getByLabelText('bought, small'));
    expect(verdict()).toContain('pays for itself');
    fireEvent.click(screen.getByLabelText('10,000'));
    expect(verdict()).toContain('one ordinary server');
    fireEvent.click(screen.getByLabelText('30 million'));
    expect(verdict()).toContain('several places');
  });
});
