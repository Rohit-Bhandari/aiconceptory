import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TrueRate } from '@/components/lesson/TrueRate';
import { trueRate } from '@/lib/truerate';
import ref from './fixtures/truerate-ref.json';

describe('true rate', () => {
  it('agrees with an independent simulation in Python', () => {
    for (const r of ref) {
      const x = trueRate(r.p, { good: r.t, bad: r.s, labels: r.m })!;
      expect(x.rate).toBeCloseTo(r.theta, 3);
      expect(Math.abs(x.margin - r.sd) / r.sd).toBeLessThan(0.12);
    }
  });
  it('corrects the number, and gives up on a useless judge', () => {
    render(<TrueRate />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('Really good: about 73%');
    expect(verdict()).toContain('risen by about 9');
    fireEvent.change(screen.getByLabelText('bad'), { target: { value: '5' } });
    expect(verdict()).toContain('throwing a coin');
    fireEvent.change(screen.getByLabelText('bad'), { target: { value: '90' } });
    fireEvent.change(screen.getByLabelText('said'), { target: { value: '99' } });
    expect(verdict()).toContain('cannot all be right');
  });
});
