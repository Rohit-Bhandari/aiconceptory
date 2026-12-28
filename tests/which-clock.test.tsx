import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { WhichClock } from '@/components/lesson/WhichClock';
import { read, type Clock } from '@/lib/whichclock';
import ref from './fixtures/whichclock-ref.json';

describe('which clock', () => {
  it('agrees with the reference in Python', () => {
    expect(ref).toHaveLength(12);
    for (const r of ref) {
      const m = read(r.id, r.clock as Clock);
      expect(m).toEqual({ shows: r.shows, waits: r.waits, hidden: r.waits - r.shows, complete: r.complete });
    }
  });
  it('shows the wait that the dashboard misses', () => {
    render(<WhichClock />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('The dashboard says 0.7 s, the person waits 8.2 s. 7.5 s of empty screen');
    fireEvent.click(screen.getByLabelText(/first readable word/));
    expect(verdict()).toContain('That fits.');
    fireEvent.click(screen.getByLabelText(/breaks off/));
    expect(verdict()).toContain('in the middle of a sentence');
  });
});
