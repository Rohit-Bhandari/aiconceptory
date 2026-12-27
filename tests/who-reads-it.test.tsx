import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { WhoReadsIt } from '@/components/lesson/WhoReadsIt';
import { PROGRAMS, finds, type Place } from '@/lib/whoreadsit';
import ref from './fixtures/whoreadsit-ref.json';

describe('who finds the rules and the skills', () => {
  it('matches what the official pages say, in all 9 cases', () => {
    expect(ref).toHaveLength(9);
    for (const [rules, skills, want] of ref as unknown as [Place, Place, Record<string, [boolean, boolean]>][]) {
      const got = Object.fromEntries(PROGRAMS.map((p) => { const r = finds(p, rules, skills); return [p, [r.rules, r.skills]]; }));
      expect(got, `${rules} ${skills}`).toEqual(want);
    }
  });
  it('needs the common file and both folders until everybody finds everything', () => {
    render(<WhoReadsIt />);
    const score = () => screen.getByTestId('score').textContent;
    const press = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));
    expect(score()).toBe('2 of 4 programs find everything.');
    press('AGENTS.md');
    press('.agents/skills');
    expect(score()).toBe('3 of 4 programs find everything.');
    press(/one is a link/);
    expect(score()).toBe('4 of 4 programs find everything.');
  });
});
