// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { averageLoss, ChatLoss } from '@/components/lesson/ChatLoss';
import data from '@/lib/data/chat-loss.json';
import ref from './fixtures/chat-loss-ref.json';

// Reference: the loss that transformers itself returns; the graded tokens come from its assistant mask.
afterEach(cleanup);

describe('average loss matches transformers', () => {
  it('for every conversation, model and way of grading', () => {
    data.forEach((c, i) => {
      for (const when of ['before', 'after'] as const) {
        expect(averageLoss(c[when], c.graded, false).mean).toBeCloseTo(ref[i][when].answers, 1);
        expect(averageLoss(c[when], c.graded, true).mean).toBeCloseTo(ref[i][when].all, 1);
      }
    });
  });
  it('grades exactly the answers and their end markers', () => {
    const graded = data.map((c) => c.tokens.filter((_, i) => c.graded[i]).join(''));
    expect(graded).toEqual([
      'The capital of France is Paris.<|im_end|>',
      'An elephant is a large animal.<|im_end|>Elephants live in Africa and Asia.<|im_end|>',
      'The review is positive.<|im_end|>',
    ]);
  });
});

describe('ChatLoss', () => {
  const text = () => screen.getByTestId('chat-loss').textContent!;
  const marked = () => document.querySelectorAll('[data-graded=true]').length;
  it('switches the grading and the model', () => {
    render(<ChatLoss />);
    expect(marked()).toBe(8);
    expect(text()).toContain('Average loss 4.67');
    fireEvent.click(screen.getByRole('button', { name: 'after 100 steps' }));
    expect(text()).toContain('Average loss 0.21');
    fireEvent.click(screen.getByRole('button', { name: 'every token' }));
    expect(marked()).toBe(22);
    expect(text()).toMatch(/\d+% of the training signal/);
    fireEvent.click(screen.getByRole('button', { name: 'Long text, short answer' }));
    expect(marked()).toBe(52);
    expect(text()).not.toMatch(/NaN|Infinity/);
  });
});
