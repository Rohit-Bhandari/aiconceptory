import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { HowFresh } from '@/components/lesson/HowFresh';
import { FEATURES, fresh, type Age, type Choice } from '@/lib/howfresh';
import ref from './fixtures/howfresh-ref.json';

const AGES: Age[] = ['night', 'minutes', 'live'];
describe('how fresh', () => {
  it('agrees with the reference in Python', () => {
    expect(ref).toHaveLength(729);
    for (const [code, off, days] of ref as [string, number, number][]) {
      const got = fresh(Object.fromEntries(FEATURES.map((f, i) => [f.id, AGES[+code[i]]])) as Choice);
      expect(got.off).toBeCloseTo(off, 9);
      expect(got.days).toBeCloseTo(days, 9);
    }
  });
  it('needs only one live number', () => {
    render(<HowFresh />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('brings nothing');
    fireEvent.click(screen.getByText('Everything at night'));
    expect(verdict()).toContain('Not accurate enough');
    for (const l of ['Delayed flights: 5 minutes', 'Lanes that are open: 5 minutes', 'People in the queue: now', 'Terminal of the person asking: now']) fireEvent.click(screen.getByLabelText(l));
    expect(verdict()).toContain('not get any cheaper');
  });
});
