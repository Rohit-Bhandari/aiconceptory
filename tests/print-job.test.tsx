import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PrintJob } from '@/components/lesson/PrintJob';
import { EMPTY, act, type Action } from '@/lib/printjob';
import ref from './fixtures/printjob-ref.json';

describe('life of an A2A task', () => {
  it('matches the Python transition table', () => {
    for (const [actions, tasks, errors] of ref as [string, string, number][]) {
      const desk = actions.split(' ').reduce((d, a) => act(d, a as Action), EMPTY);
      expect([desk.tasks.join(' '), desk.log.filter((l) => l.error).length], actions).toEqual([tasks, errors]);
    }
  });
  it('plays an order with a question, and refuses a message after the end', () => {
    render(<PrintJob />);
    const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
    expect((screen.getByRole('button', { name: 'Deliver' }) as HTMLButtonElement).disabled).toBe(true);
    ['New order', 'Start', 'Ask back', 'Send a message', 'Deliver', 'Send a message'].forEach(press);
    expect(screen.getByTestId('tasks').textContent).toBe('Task 1: completed (closed)');
    expect(screen.getByText(/this task is closed/)).toBeTruthy();
    press('New order');
    expect(screen.getByTestId('tasks').textContent).toContain('Task 2: submitted');
  });
});
