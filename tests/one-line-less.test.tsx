import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { OneLineLess } from '@/components/lesson/OneLineLess';
import { score, type Exam, type LineId } from '@/lib/onelineless';
import ref from './fixtures/onelineless-ref.json';

describe('one line less', () => {
  it('agrees with the reference in Python', () => {
    expect(ref).toHaveLength(64);
    for (const r of ref) expect(score(r.lines as LineId[], r.exam as Exam)).toBeCloseTo(r.score, 9);
  });
  it('shows the harmful line only in the broad exam', () => {
    render(<OneLineLess />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    fireEvent.click(screen.getByLabelText('Answer in at most 25 words.'));
    expect(verdict()).toContain('No difference');
    fireEvent.click(screen.getByLabelText(/Broad exam/));
    expect(verdict()).toContain('6.0 points better');
  });
});
