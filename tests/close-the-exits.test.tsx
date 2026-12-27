import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CloseTheExits } from '@/components/lesson/CloseTheExits';
import { CONTROLS, openExits, type Control } from '@/lib/exits';
import ref from './fixtures/exits-ref.json';

describe('close the exits', () => {
  it('agrees with following a secret through a small world, for all 32 settings', () => {
    const names = Object.keys(CONTROLS) as Control[];
    expect(ref).toHaveLength(32);
    for (const [flags, seen] of ref as [boolean[], string[]][])
      expect(openExits(new Set(names.filter((_, i) => flags[i]))).sort(), JSON.stringify(flags)).toEqual(seen);
  });
  it('leaves one forgotten exit unless the session is locked', () => {
    render(<CloseTheExits />);
    const text = () => screen.getByTestId('verdict').textContent;
    expect(text()).toBe('6 ways out are still open. One is enough.');
    for (const name of [/permitted web/, /person confirms/, /own server/, /DNS/]) fireEvent.click(screen.getByLabelText(name));
    expect(text()).toBe('One way out is still open. One is enough.');
    expect(screen.getByTestId('search').textContent).toContain('open');
    fireEvent.click(screen.getByLabelText(/After foreign text/));
    expect(text()).toContain('All closed.');
    fireEvent.click(screen.getByLabelText(/person confirms/));
    expect(text()).toContain('All closed.');
  });
});
