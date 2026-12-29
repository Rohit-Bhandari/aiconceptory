import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { HouseRules } from '@/components/lesson/HouseRules';
import { agreement, CHOICES, kappa, TEXTS, together, withYou } from '@/lib/houserules';
import ref from './fixtures/houserules-ref.json';

describe('house rules', () => {
  it('agrees with the reference in Python', () => {
    for (const rule of ['short', 'long'] as const) {
      TEXTS.forEach((t, i) => expect(together(t[rule])).toBeCloseTo(ref[rule].each[i], 9));
      expect(agreement(rule)).toBeCloseTo(ref[rule].agree, 9);
      expect(kappa(rule)).toBeCloseTo(ref[rule].kappa, 9);
      expect(withYou(TEXTS.map((t) => t.right), rule)).toBeCloseTo(ref[rule].right, 9);
    }
    expect(ref.long.majority).toEqual(TEXTS.map((t) => t.right));
  });
  it('lets the learner decide, and explains only at the end', () => {
    render(<HouseRules />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('0 of 8');
    TEXTS.forEach((t, i) => {
      expect(screen.queryByText(new RegExp(TEXTS[0].why))).toBeNull();
      fireEvent.click(within(screen.getByRole('group', { name: `Text ${i + 1}` })).getAllByRole('button')[CHOICES.indexOf(t.right)]);
    });
    expect(verdict()).toContain('switch to the long rule');
    expect(screen.getByText(new RegExp(TEXTS[0].why))).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Long rule' }));
    expect(verdict()).toContain('another rule');
  });
});
