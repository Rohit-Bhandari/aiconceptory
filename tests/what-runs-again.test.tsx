import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { WhatRunsAgain } from '@/components/lesson/WhatRunsAgain';
import { result, starts, type Build, type Event } from '@/lib/whatrunsagain';
import ref from './fixtures/whatrunsagain-ref.json';

describe('what runs again after a pause', () => {
  it('matches real runs with LangGraph, SQLite and killed processes', () => {
    expect(ref).toHaveLength(18);
    for (const [build, key, event, runs, messages, bookings] of ref as [Build, number, Event, string[], number, number][]) {
      const name = `${build} ${key} ${event}`;
      expect(starts(build, event).map((r) => r.join(' ')), name).toEqual(runs);
      expect(result(build, event, key === 1), name).toEqual({ messages, bookings });
    }
  });
  it('shows the double message, and how steps and a key repair it', () => {
    render(<WhatRunsAgain />);
    const out = () => screen.getByTestId('outcome').textContent;
    expect(out()).toBe('The town hall got 2 messages. The hall was booked once.');
    fireEvent.click(screen.getByRole('button', { name: 'LangGraph, separate steps' }));
    fireEvent.click(screen.getByRole('button', { name: 'Crash after booking' }));
    expect(out()).toBe('The town hall got 1 message. The hall was booked twice.');
    fireEvent.click(screen.getByRole('checkbox'));
    expect(out()).toBe('The town hall got 1 message. The hall was booked once.');
  });
});
