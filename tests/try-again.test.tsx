import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TryAgain } from '@/components/lesson/TryAgain';
import { tries, type Profile } from '@/lib/tryagain';
import ref from './fixtures/tryagain-ref.json';

describe('try again', () => {
  it('agrees with counting all sequences of successes and failures', () => {
    expect(ref).toHaveLength(24);
    for (const [name, k, once, always] of ref as [Profile, number, number, number][]) {
      const r = tries(name, k);
      expect(r.once, `${name} ${k}`).toBeCloseTo(once, 10);
      expect(r.always, `${name} ${k}`).toBeCloseTo(always, 10);
    }
  });
  it('shows that one try hides the difference', () => {
    render(<TryAgain />);
    const text = () => screen.getByTestId('verdict').textContent;
    expect(text()).toBe('Of 100 tasks, about 32 work every time, and about 68 only sometimes.');
    fireEvent.click(screen.getByRole('button', { name: /Half: always/ }));
    expect(text()).toContain('about 53 work every time');
    fireEvent.click(screen.getByRole('button', { name: /Three quarters/ }));
    expect(text()).toContain('More tries change nothing');
    fireEvent.change(screen.getByRole('slider'), { target: { value: '1' } });
    expect(text()).toContain('exactly the same');
  });
});
