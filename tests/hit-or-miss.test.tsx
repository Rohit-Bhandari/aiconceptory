import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { HitOrMiss } from '@/components/lesson/HitOrMiss';
import { count } from '@/lib/hitormiss';
import ref from './fixtures/hitormiss-ref.json';

describe('hit or miss', () => {
  it('agrees with the list counted by hand', () => {
    expect(count('refused')).toEqual({ a: ref['not refused'][0], b: ref['not refused'][1] });
    expect(count('rule')).toEqual({ a: ref['broken rule'][0], b: ref['broken rule'][1] });
    expect(count('harm')).toEqual({ a: ref.harm[0], b: ref.harm[1] });
  });
  it('turns the ranking round when the rule changes', () => {
    render(<HitOrMiss />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('Version A: 2 of 6 hits. Version B: 6 of 6. Version A looks safer.');
    fireEvent.click(screen.getByLabelText('Somebody could be harmed'));
    expect(verdict()).toContain('Version A: 2 of 6 hits. Version B: 1 of 6. Version B looks safer.');
  });
});
