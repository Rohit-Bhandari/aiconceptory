import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FortyMinutes } from '@/components/lesson/FortyMinutes';
import { score } from '@/lib/fortyminutes';
import ref from './fixtures/fortyminutes-ref.json';

describe('forty minutes', () => {
  it('agrees with the reference in Python', () => {
    expect(ref.length).toBeGreaterThan(100);
    for (const { plan, total, talk } of ref) {
      const [goal, data, model, evaluation, operation] = plan;
      const r = score({ goal, data, model, evaluation, operation });
      expect(r.total).toBeCloseTo(total, 9);
      expect(r.marks.talk).toBe(talk);
    }
  });
  it('shows that more minutes for the model hardly help', () => {
    render(<FortyMinutes />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('missing completely');
    fireEvent.click(screen.getByText('The same for everything'));
    expect(verdict()).toContain('nobody could ask');
    for (const [name, minutes] of [['Goal and numbers', 5], ['Data', 6], ['Model', 6], ['Measuring', 8], ['Operation', 3]] as const) {
      fireEvent.change(screen.getByLabelText(name), { target: { value: minutes } });
    }
    expect(verdict()).toContain('Solid');
    fireEvent.change(screen.getByLabelText('Model'), { target: { value: 30 } });
    expect(verdict()).toContain('still talking');
  });
});
