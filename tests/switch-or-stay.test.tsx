import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SwitchOrStay } from '@/components/lesson/SwitchOrStay';
import { change, helper, stay } from '@/lib/switchorstay';
import ref from './fixtures/switchorstay-ref.json';

describe('switch or stay', () => {
  it('agrees with playing every call against a cache, for all settings', () => {
    expect(ref).toHaveLength(72);
    for (const [c, n, f, s, ch, h] of ref) {
      expect(stay(c, n)).toBeCloseTo(s, 5);
      expect(change(c, n, f)).toBeCloseTo(ch, 5);
      expect(helper(c, n, f)).toBeCloseTo(h, 5);
    }
  });
  it('pays off from the third step on, and not if the small model needs four times as many', () => {
    render(<SwitchOrStay />);
    const cents = (id: string) => parseFloat(screen.getByTestId(id).textContent!);
    const pick = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
    pick('1');
    expect(cents('change') / cents('stay')).toBeGreaterThan(1.9);
    pick('2');
    expect(cents('change')).toBeGreaterThan(cents('stay'));
    pick('3');
    expect(cents('change')).toBeLessThan(cents('stay'));
    pick('4 times as many');
    expect(cents('change')).toBeGreaterThan(cents('stay'));
    pick('20');
    pick('as many steps');
    expect(screen.getByTestId('verdict').textContent).toContain('The helper wins');
  });
});
