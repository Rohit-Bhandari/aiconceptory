import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { VectorBill } from '@/components/lesson/VectorBill';
import { bill, type Count, type Originals, type Size } from '@/lib/vectorbill';
import ref from './fixtures/vectorbill-ref.json';

describe('vector bill', () => {
  it('agrees with the reference in Python', () => {
    expect(ref).toHaveLength(36);
    for (const r of ref) {
      const got = bill(r.count as Count, r.size as Size, r.originals as Originals);
      expect(got.dollars / r.dollars).toBeCloseTo(1, 9);
      expect(got.memory / r.memory).toBeCloseTo(1, 9);
      expect([got.found, got.ms]).toEqual([r.found, r.ms]);
    }
  });
  it('finds the cheap way', () => {
    render(<VectorBill />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('It can be done for');
    fireEvent.click(screen.getByLabelText(/squeezed/));
    expect(verdict()).toContain('does not get any cheaper');
    fireEvent.click(screen.getByLabelText('thrown away'));
    expect(verdict()).toContain('Too many mistakes');
    fireEvent.click(screen.getByLabelText(/far away/));
    expect(verdict()).toContain('Too slow');
  });
});
