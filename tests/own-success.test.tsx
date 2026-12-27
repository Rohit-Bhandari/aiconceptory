import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { OwnSuccess } from '@/components/lesson/OwnSuccess';
import { run, type How } from '@/lib/ownsuccess';
import ref from './fixtures/ownsuccess-ref.json';

describe('own success', () => {
  it('has as many bursts as the reference in Python', () => {
    for (const how of ['never', 'naive', 'control'] as How[]) {
      const got = run(how).map((y) => y.bursts);
      expect(got).toHaveLength(ref[how].length);
      got.forEach((b, i) => expect(b).toBeCloseTo(ref[how][i], 5));
    }
  });
  it('shows that training every year is worse than never', () => {
    render(<OwnSuccess />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('1,450 bursts');
    fireEvent.click(screen.getByLabelText('Never train again'));
    expect(verdict()).toContain('1,000 bursts');
    fireEvent.click(screen.getByLabelText(/leave 50/));
    expect(verdict()).toContain('559 bursts');
  });
});
