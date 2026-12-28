import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StopFirst } from '@/components/lesson/StopFirst';
import { incident, type Cause, type Move, type Notice } from '@/lib/stopfirst';
import ref from './fixtures/stopfirst-ref.json';

describe('stop first', () => {
  it('agrees with the reference in Python', () => {
    expect(ref).toHaveLength(24);
    for (const { notice, move, cause, ...result } of ref) {
      expect(incident(notice as Notice, move as Move, cause as Cause)).toEqual(result);
    }
  });
  it('shows what each first move costs', () => {
    render(<StopFirst />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('102 passengers got a wrong promise. It stopped at 16:50');
    fireEvent.click(screen.getByLabelText(/compares every promise/));
    fireEvent.click(screen.getByLabelText(/yesterday/));
    expect(verdict()).toContain('7 passengers');
    expect(verdict()).toContain('Nobody had to step in');
    fireEvent.click(screen.getByLabelText(/provider changed/));
    expect(verdict()).toContain('15 passengers');
    fireEvent.click(screen.getByLabelText(/only the topic/));
    expect(verdict()).toContain('6 passengers');
    expect(verdict()).toContain('225 questions by hand');
  });
});
