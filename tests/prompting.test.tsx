// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { PromptParts } from '@/components/lesson/PromptParts';
import { VoteReplay } from '@/components/lesson/VoteReplay';
import prompts from '@/lib/data/prompt-parts.json';
import votes from '@/lib/data/votes.json';
import { countVotes } from '@/lib/votes';

afterEach(cleanup);

/** The strict reader of the notebook, written again. */
const read = (text: string) => {
  const lines = text.trim().split('\n');
  const parts = lines[0].split(';').map((p) => p.trim().toLowerCase().replace(/\.+$/, ''));
  return lines.length === 1 && parts.length === 3 ? parts.join('; ') : null;
};

describe('prompt parts', () => {
  it('has all eight combinations, judged as the notebook does', () => {
    expect(new Set(prompts.runs.map((r) => r.parts.join())).size).toBe(8);
    for (const r of prompts.runs) {
      expect(r.right).toBeLessThanOrEqual(r.readable);
      r.answers.forEach((a, i) => expect(read(a) === prompts.facts[i], `${r.parts} ${a}`).toBe(r.ok[i]));
    }
  });
  it('matches the table in the lesson', () => {
    const right = (...parts: number[]) => prompts.runs.find((r) => r.parts.join() === parts.join())!.right;
    expect([right(1, 0, 0), right(0, 0, 1), right(1, 0, 1), right(1, 1, 1)]).toEqual([0, 0, 23, 32]);
  });
  it('reacts to clicks', () => {
    render(<PromptParts />);
    const text = () => screen.getByTestId('prompt-parts').textContent!;
    expect(text()).toContain('0 of 40');
    for (const name of [/Form of the answer/, /something is missing/, /Three examples/]) fireEvent.click(screen.getByRole('button', { name }));
    expect(text()).toContain('32 of 40');
  });
});

describe('votes', () => {
  it('counts, and ignores unreadable answers', () => {
    expect(countVotes([18, 26, null, 18])).toEqual([
      { value: 18, count: 2 },
      { value: 26, count: 1 },
    ]);
    expect(countVotes([null])).toEqual([]);
  });
  it('has 15 answers per task, and one task where the majority is wrong', () => {
    for (const t of votes.tasks) expect(t.answers).toHaveLength(15);
    const wrong = votes.tasks.filter((t) => countVotes(t.answers)[0].value !== t.right);
    expect(wrong.length).toBeGreaterThanOrEqual(1);
    expect(wrong.at(-1)!.question).toContain('apples');
  });
  it('votes until the end', () => {
    render(<VoteReplay />);
    const status = () => screen.getByTestId('vote-replay').textContent!;
    expect(status()).toContain('of 1 answer ');
    fireEvent.click(screen.getByRole('button', { name: 'ask once more' }));
    expect(status()).toMatch(/of 2 answers|tie/);
    fireEvent.click(screen.getByRole('button', { name: 'all 15' }));
    expect(status()).toContain('which is right');
    fireEvent.click(screen.getByRole('button', { name: String(votes.tasks.length) }));
    fireEvent.click(screen.getByRole('button', { name: 'all 15' }));
    expect(status()).toContain('which is wrong');
  });
});
