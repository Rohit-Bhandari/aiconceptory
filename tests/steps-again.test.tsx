import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StepsAgain } from '@/components/lesson/StepsAgain';
import { rerun, STEPS } from '@/lib/stepsagain';
import ref from './fixtures/stepsagain-ref.json';

describe('steps again', () => {
  it('runs the same steps as the real DVC, for all 14 cases', () => {
    expect(ref).toHaveLength(14);
    for (const r of ref) expect(rerun(r.change, r.lock).map((i) => STEPS[i])).toEqual(r.ran);
  });
  it('skips what has not changed, and warns about the library', () => {
    render(<StepsAgain />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('No waiting.');
    fireEvent.click(screen.getByLabelText('A comment in the cleaning code'));
    expect(verdict()).toContain('40 min instead of 3 h 46 min.');
    expect(screen.getByTestId('step-train').textContent).toContain('stays as it is');
    fireEvent.click(screen.getByLabelText('A new version of a library'));
    expect(verdict()).toContain('Careful!');
    fireEvent.click(screen.getByLabelText('Also watch the list of libraries'));
    expect(verdict()).toContain('3 h 46 min instead of 3 h 46 min.');
  });
});
