import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { WhichAlarm } from '@/components/lesson/WhichAlarm';
import { CASES, look } from '@/lib/whichalarm';
import ref from './fixtures/whichalarm-ref.json';

describe('which alarm', () => {
  it('agrees with exact integrals from scipy', () => {
    for (const c of CASES) {
      const r = ref[c.id as keyof typeof ref];
      const s = look(c);
      expect(s.psi).toBeCloseTo(r.psi, 1);
      expect(s.says).toBeCloseTo(r.says, 3);
      expect(s.right).toBeCloseTo(r.acc, 3);
    }
  });
  it('rings when it gets better, and is quiet when it gets worse', () => {
    render(<WhichAlarm />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('Everything as usual');
    fireEvent.click(screen.getByLabelText(/Much older/));
    expect(verdict()).toContain('although the model has got better');
    fireEvent.click(screen.getByLabelText(/middle-aged/));
    expect(verdict()).toContain('The alarm is right');
    fireEvent.click(screen.getByLabelText(/Spare parts/));
    expect(verdict()).toContain('No alarm today');
  });
});
