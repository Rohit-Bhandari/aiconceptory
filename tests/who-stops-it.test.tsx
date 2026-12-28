import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { WhoStopsIt } from '@/components/lesson/WhoStopsIt';
import { whoStopsIt, type Part, type Trouble } from '@/lib/whostopsit';
import ref from './fixtures/whostopsit-ref.json';

describe('who stops it', () => {
  it('agrees with the reference in Python', () => {
    expect(ref).toHaveLength(56);
    for (const { trouble, parts, ...result } of ref) {
      expect(whoStopsIt(trouble as Trouble, parts as Part[])).toEqual(result);
    }
  });
  it('shows what each part is good for', () => {
    render(<WhoStopsIt />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('It hits people');
    fireEvent.click(screen.getByLabelText('Gateway'));
    expect(verdict()).toContain('It is cushioned');
    fireEvent.click(screen.getByLabelText(/shortens the prompt/));
    expect(verdict()).toContain('It hits people');
    fireEvent.click(screen.getByLabelText(/Exam/));
    expect(verdict()).toContain('names the questions');
    fireEvent.click(screen.getByLabelText('Traces'));
    fireEvent.click(screen.getByLabelText(/new kind of hornet/));
    expect(verdict()).toContain('Everything is green');
    expect(verdict()).toContain('for hours');
  });
});
