import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LeverStack } from '@/components/lesson/LeverStack';
import { bill, LEVERS, saves, type Lever } from '@/lib/leverstack';
import ref from './fixtures/leverstack-ref.json';

describe('lever stack', () => {
  it('agrees with the reference in Python, which starts from tokens and prices', () => {
    expect(ref).toHaveLength(16);
    for (const r of ref) {
      const on = new Set(r.on as Lever[]);
      expect(bill(on).total).toBeCloseTo(r.total, 3);
      for (const l of LEVERS) expect(saves(on, l)).toBeCloseTo(r.saves[l], 3);
    }
  });
  it('shows that a lever is worth less once others are pulled', () => {
    render(<LeverStack />);
    const text = (id: string) => screen.getByTestId(id).textContent;
    expect(text('verdict')).toContain('17,200 euros this month. No lever pulled yet.');
    expect(text('saves-batch')).toContain('would save now: 4,800 euros');
    for (const box of screen.getAllByRole('checkbox')) fireEvent.click(box);
    expect(text('verdict')).toContain('2,640 euros this month, 85% less');
    expect(text('saves-batch')).toContain('saves here: 560 euros (alone: 4,800 euros)');
  });
});
