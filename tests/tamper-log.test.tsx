import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TamperLog } from '@/components/lesson/TamperLog';
import { log, sha256 } from '@/lib/tamperlog';
import ref from './fixtures/tamperlog-ref.json';

describe('tamper log', () => {
  it('calculates the same fingerprints as Python', () => {
    for (const [word, print] of ref.words) expect(sha256(word)).toBe(print);
    expect(log('none').map((l) => l.print)).toEqual(ref.none);
    expect(log('rebuild').map((l) => l.print)).toEqual(ref.rebuild);
  });
  it('misses two tricks without a note elsewhere, and none with it', () => {
    render(<TamperLog />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('all right');
    fireEvent.click(screen.getByLabelText(/turn the/));
    expect(verdict()).toContain('Caught');
    for (const trick of [/calculate all/, /Delete/]) {
      fireEvent.click(screen.getByLabelText(trick));
      expect(verdict()).toContain('Not noticed');
      fireEvent.click(screen.getByRole('checkbox'));
      expect(verdict()).toContain('Caught');
      fireEvent.click(screen.getByRole('checkbox'));
    }
  });
});
