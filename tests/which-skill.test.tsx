import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { WhichSkill } from '@/components/lesson/WhichSkill';
import { REQUESTS, SKILLS, entry, opened, score, wanted, type Style } from '@/lib/whichskill';
import ref from './fixtures/whichskill-ref.json';

const NAMES: Record<Style, keyof typeof ref.got> = { short: 'short name only', vague: 'vague description', telling: 'telling name only', what: 'says what', when: 'says what and when' };

describe('which skill is opened', () => {
  it('shows exactly what was measured', () => {
    expect(REQUESTS).toEqual(ref.requests);
    expect(SKILLS.map((s) => [s.short, s.name, s.vague, s.what, s.when])).toEqual(Object.values(ref.skills));
    const mark = (n: number) => (n < 0 ? '-' : String(n));
    expect(REQUESTS.map((_, i) => mark(wanted(i))).join('')).toBe(ref.want);
    for (const [style, name] of Object.entries(NAMES)) expect(REQUESTS.map((_, i) => mark(opened(style as Style, i))).join('')).toBe(ref.got[name]);
    expect((['short', 'vague', 'telling', 'what', 'when'] as Style[]).map(score)).toEqual([10, 8, 17, 16, 21]);
    expect(entry('when', 0).length).toBeLessThan(1024);
  });
  it('changes with the description and with the group', () => {
    render(<WhichSkill />);
    expect(screen.getByTestId('entry').textContent).toContain('tickets: Helps with tickets.');
    expect(screen.getByTestId('score').textContent).toContain('8 of 24');
    const list = () => within(screen.getByRole('list', { name: 'Requests' }));
    expect(list().getAllByText(/✗/)).toHaveLength(3);
    fireEvent.click(screen.getByRole('button', { name: 'Says what and when' }));
    expect(screen.getByTestId('score').textContent).toContain('21 of 24');
    expect(list().getAllByText(/✓ opens refund-tickets/)).toHaveLength(4);
    fireEvent.change(screen.getByRole('combobox'), { target: { value: '-1' } });
    expect(list().getAllByText(/✓ opens no skill/)).toHaveLength(8);
    expect(screen.queryByTestId('entry')).toBeNull();
  });
});
