import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { WhoDecides } from '@/components/lesson/WhoDecides';
import { decide, type Action, type Mode, type Result } from '@/lib/whodecides';
import ref from './fixtures/whodecides-ref.json';

describe('who decides about an action', () => {
  it('matches the documented rules in all 160 cases', () => {
    expect(ref).toHaveLength(40);
    for (const [mode, allowTest, denyPush, hookPrices, want] of ref as unknown as [Mode, boolean, boolean, boolean, Record<Action, Result>][])
      for (const action of Object.keys(want) as Action[])
        expect(decide(mode, action, { allowTest, denyPush, hookPrices }).result, `${mode} ${action} ${allowTest}${denyPush}${hookPrices}`).toBe(want[action]);
  });
  it('lets no win, even when everything is allowed', () => {
    render(<WhoDecides />);
    const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
    expect(screen.getAllByText('A second model decides')).toHaveLength(2);
    press('Manual');
    expect(screen.getByTestId('score').textContent).toBe('You are interrupted for 3 of 4 actions.');
    fireEvent.click(screen.getByRole('checkbox', { name: /npm test/ }));
    expect(screen.getByTestId('score').textContent).toBe('You are interrupted for 2 of 4 actions.');
    press('Bypass');
    expect(screen.getAllByText('It runs')).toHaveLength(4);
    fireEvent.click(screen.getByRole('checkbox', { name: /git push/ }));
    fireEvent.click(screen.getByRole('checkbox', { name: /Hook/ }));
    expect(screen.getAllByText('Refused')).toHaveLength(2);
  });
});
