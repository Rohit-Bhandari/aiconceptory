import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { WhatWeKnew } from '@/components/lesson/WhatWeKnew';
import { live, ROWS, trainingValue, type How } from '@/lib/whatweknew';
import ref from './fixtures/whatweknew-ref.json';

describe('what we knew', () => {
  it('agrees with a real database that was filled night by night', () => {
    expect(ROWS.map((r) => live(r.t))).toEqual(ref.live);
    expect(ref.out).toHaveLength(6);
    for (const o of ref.out) expect(ROWS.map((r) => trainingValue(r.t, o.how as How, o.nightly))).toEqual(o.values);
  });
  it('is only right with what was known, and when', () => {
    render(<WhatWeKnew />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('0 of 4 rows are right. The model learns from the future.');
    fireEvent.click(screen.getByLabelText('Count what had happened by then'));
    expect(verdict()).toContain('2 of 4');
    fireEvent.click(screen.getByLabelText('Count what we knew by then'));
    expect(verdict()).toContain('3 of 4');
    fireEvent.click(screen.getByRole('checkbox'));
    expect(verdict()).toContain('All four rows are right');
  });
});
