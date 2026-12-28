import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { NewBase } from '@/components/lesson/NewBase';
import { ways, type Kept, type Next, type Task } from '@/lib/newbase';
import ref from './fixtures/newbase-ref.json';

describe('new base', () => {
  it('agrees with the reference in Python', () => {
    expect(ref).toHaveLength(36);
    for (const r of ref) {
      const w = ways(r.task as Task, r.next as Next, r.kept as Kept, r.oldRuns);
      expect(w.choice).toBe(r.choice);
      for (const row of w.rows) {
        expect(row.quality).toBe(r.quality[row.move]);
        expect(row.labels).toBe(r.labels[row.move]);
      }
    }
  });
  it('shows what the old base and the kept notes are worth', () => {
    render(<NewBase />);
    const text = (id: string) => screen.getByTestId(id).textContent;
    expect(text('copy')).toContain('43%');
    expect(text('verdict')).toContain('Keep the old base and the old adapter.');
    fireEvent.click(screen.getByLabelText(/query for the parts/));
    expect(text('verdict')).toContain('Refresh: the old one labels');
    fireEvent.click(screen.getByLabelText(/old base can still be run/));
    expect(text('verdict')).toContain('People have to label 6,000 notes.');
  });
});
