import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { WhichCopy } from '@/components/lesson/WhichCopy';
import { play, type Proto, type Step } from '@/lib/whichcopy';
import ref from './fixtures/whichcopy-ref.json';

describe('two copies of an MCP server', () => {
  it('matches real requests to two real servers, with restarts', () => {
    expect(ref).toHaveLength(12);
    for (const [proto, sticky, steps, answers] of ref as [Proto, boolean, string, string[]][]) {
      const got = play(proto, sticky, [...steps] as Step[]).filter((r) => r.step === 'c').map((r) => r.copy + (r.ok ? '200' : '404'));
      expect(got, `${proto} ${sticky} ${steps}`).toEqual(answers);
    }
  });
  it('fails with a session, works when it is sticky, and fails again after a restart', () => {
    render(<WhichCopy />);
    const score = () => screen.getByTestId('score').textContent;
    const press = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));
    expect(score()).toBe('1 of 3 calls got an answer.');
    fireEvent.click(screen.getByRole('checkbox'));
    expect(score()).toBe('3 of 3 calls got an answer.');
    press('Restart copy A');
    press('Call a tool');
    expect(score()).toBe('3 of 4 calls got an answer.');
    press(/New version/);
    expect(score()).toBe('4 of 4 calls got an answer.');
  });
});
