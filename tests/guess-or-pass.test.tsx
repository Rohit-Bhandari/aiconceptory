import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { GuessOrPass } from '@/components/lesson/GuessOrPass';
import { exam } from '@/lib/guessorpass';
import ref from './fixtures/guessorpass-ref.json';

describe('guess or pass', () => {
  it('agrees with going through the exam question by question', () => {
    for (const r of ref) {
      const x = exam(r.penalty, r.vain);
      expect(x.right).toBeCloseTo(r.right, 5);
      expect(x.wrong).toBeCloseTo(r.wrong, 5);
      expect(x.pass).toBe(r.passed);
    }
  });
  it('stops guessing when a wrong answer costs something', () => {
    render(<GuessOrPass />);
    const text = (id: string) => screen.getByTestId(id).textContent;
    expect([text('right'), text('wrong'), text('pass')]).toEqual(['68', '32', '0']);
    fireEvent.click(screen.getByLabelText('3 points'));
    expect([text('right'), text('wrong'), text('pass')]).toEqual(['54', '6', '40']);
    expect(text('verdict')).toContain('more than 75% sure');
    fireEvent.click(screen.getByLabelText(/overestimates/));
    expect(text('wrong')).toBe('13');
  });
});
