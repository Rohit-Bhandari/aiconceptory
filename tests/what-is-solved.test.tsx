import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { WhatIsSolved } from '@/components/lesson/WhatIsSolved';
import { BOTS, MEANINGS, solved } from '@/lib/whatissolved';
import ref from './fixtures/whatissolved-ref.json';

describe('what is solved', () => {
  it('agrees with counting single conversations', () => {
    for (const b of ['A', 'B'] as const) expect(MEANINGS.map((_, m) => solved(BOTS[b], m))).toEqual(ref[b]);
  });
  it('turns the order around when giving up no longer counts as solved', () => {
    render(<WhatIsSolved />);
    const text = (id: string) => screen.getByTestId(id).textContent;
    expect([text('A'), text('B')]).toEqual(['82%', '67%']);
    expect(text('verdict')).toContain('Bot A leads by 15 points');
    fireEvent.click(screen.getByLabelText(/did not simply give up/));
    expect(text('verdict')).toContain('Now bot B leads by 5 points');
    fireEvent.click(screen.getByLabelText(/really right/));
    expect([text('A'), text('B')]).toEqual(['46%', '56%']);
  });
});
