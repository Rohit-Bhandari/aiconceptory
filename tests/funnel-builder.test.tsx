import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FunnelBuilder } from '@/components/lesson/FunnelBuilder';
import { funnel, type Sketch } from '@/lib/funnel';
import ref from './fixtures/funnel-ref.json';

describe('funnel', () => {
  it('agrees with the reference in Python', () => {
    expect(ref).toHaveLength(36);
    for (const { total, page, ...s } of ref) {
      const got = funnel(s as Sketch);
      expect(got.total).toBeCloseTo(total, 9);
      expect(got.page).toBeCloseTo(page, 9);
    }
  });
  it('shows where the good ones are lost', () => {
    render(<FunnelBuilder />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('30 of 100');
    fireEvent.click(screen.getByLabelText('5,000'));
    expect(verdict()).toContain('too slow');
    fireEvent.click(screen.getByLabelText('yes'));
    fireEvent.click(screen.getByLabelText('three different searches'));
    expect(verdict()).toContain('61 of 100');
    expect(verdict()).toContain('hardly do better');
  });
});
