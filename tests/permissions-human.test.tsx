import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { AskFirst } from '@/components/lesson/AskFirst';
import { NineSeconds } from '@/components/lesson/NineSeconds';
import { emails, play, type Place, type Trouble } from '@/lib/askfirst';
import { ending } from '@/lib/nineseconds';
import resume from './fixtures/resume-ref.json';
import walls from './fixtures/walls-ref.json';

afterEach(cleanup);

describe('nine seconds', () => {
  it('matches the Python reference for all 64 combinations', () => {
    expect(walls).toHaveLength(64);
    for (const [key, net, scope, ask, delay, backup, end] of walls) {
      expect(ending({ key: !!key, net: !!net, scope: !!scope, ask: !!ask, delay: !!delay, backup: !!backup })).toBe(end);
    }
  });

  it('shows how each wall changes the ending', () => {
    render(<NineSeconds />);
    const status = screen.getByTestId('nine-seconds');
    expect(status.textContent).toContain('Everything is gone');
    fireEvent.click(screen.getByText('Backup in another place'));
    expect(status.textContent).toContain('since the last backup is lost');
    fireEvent.click(screen.getByText('Key only for web addresses'));
    expect(status.textContent).toContain('this key may not delete');
    fireEvent.click(screen.getByText('Remove all'));
    expect(status.textContent).toContain('Everything is gone');
  });
});

describe('ask first', () => {
  it('matches the Python reference', () => {
    expect(resume).toHaveLength(12);
    for (const [place, trouble, n] of resume) expect(emails(play(place as Place, trouble as Trouble))).toBe(n);
  });

  it('only the fixed number survives a double click and a crash', () => {
    render(<AskFirst />);
    const status = screen.getByTestId('ask-first');
    expect(status.textContent).toContain('2 emails');
    fireEvent.click(screen.getByText('After the question'));
    expect(status.textContent).toContain('This is right');
    fireEvent.click(screen.getByText('He clicks twice'));
    expect(status.textContent).toContain('2 emails');
    fireEvent.click(screen.getByText('After it, with a fixed number'));
    expect(status.textContent).toContain('This is right');
    fireEvent.click(screen.getByText('He says no'));
    expect(status.textContent).toContain('0 emails');
  });
});
