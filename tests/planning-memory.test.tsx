import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { CoachMemory } from '@/components/lesson/CoachMemory';
import { SecondLook } from '@/components/lesson/SecondLook';
import { QUESTIONS, contents, recall, type MemoryId } from '@/lib/coachmemory';
import { secondLook, type Mode } from '@/lib/secondlook';
import reference from './fixtures/memory-ref.json';

afterEach(cleanup);

describe('the second look', () => {
  it('matches the Python reference', () => {
    for (const [right, repair, harm, mode, repaired, broken, after] of reference.look as [number, number, number, Mode, number, number, number][]) {
      expect(secondLook(right, repair, harm, mode)).toEqual({ repaired, broken, after });
    }
  });

  it('helps a weak start, hurts a strong one, and never hurts behind a test', () => {
    render(<SecondLook />);
    const status = screen.getByTestId('second-look');
    expect(status.textContent).toContain('Worth it');
    fireEvent.click(screen.getByText('Strong start: 95 right'));
    expect(status.textContent).toContain('It made things worse');
    fireEvent.click(screen.getByText('Only if a test fails'));
    expect(status.textContent).toContain('0 broken');
    expect(status.textContent).toContain('Worth it');
  });
});

describe('the memory of the coach', () => {
  it('matches the Python reference', () => {
    for (const [id, answers] of Object.entries(reference.coach)) {
      expect(QUESTIONS.map((q) => recall(id as MemoryId, q))).toEqual(answers);
    }
  });

  it('keeps the old value only with history', () => {
    expect(contents('overwrite')[0]).toBe('race: Hamburg');
    expect(contents('history')[0]).toBe('race: Hamburg (since week 3; before: Paris, from week 1)');
  });

  it('tells the reader', () => {
    render(<CoachMemory />);
    const status = screen.getByTestId('coach-memory');
    expect(status.textContent).toContain('1 of 5 right. The rest is forgotten.');
    fireEvent.click(screen.getByText('Keep all, search by words'));
    expect(status.textContent).toContain('3 of 5 right. 2 wrong');
    fireEvent.click(screen.getByText('One line per topic, with history'));
    expect(status.textContent).toContain('5 of 5 right');
  });
});
