import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BreakTheModel } from '@/components/lesson/BreakTheModel';
import { accuracy, can, points, same, TEST, worse, type Name } from '@/lib/breakthemodel';
import ref from './fixtures/breakthemodel-ref.json';

describe('break the model', () => {
  it('scores every sentence like the version in Python', () => {
    expect(ref.scores.length).toBe(40);
    for (const s of ref.scores) expect([points('A', s.text), points('B', s.text)]).toEqual([s.A, s.B]);
    for (const m of ['A', 'B'] as Name[]) {
      expect(accuracy(m) * TEST.length).toBeCloseTo(ref.acc[m]);
      expect([can(m), same(m), worse(m)]).toEqual([ref.beh[m].can, ref.beh[m].same, ref.beh[m].worse]);
    }
  });
  it('shows that the model with the better score cannot do "not"', () => {
    render(<BreakTheModel />);
    expect(screen.getByTestId('accuracy').textContent).toContain('model A 95% right, model B 80%');
    fireEvent.click(screen.getByLabelText('Can it do "not"?'));
    expect(screen.getByTestId('kind-can').textContent).toContain('A: 0/4');
    expect(screen.getByTestId('kind-can').textContent).toContain('B: 4/4');
    expect(screen.getByTestId('verdict').textContent).toBe('Model A says: bad. Model B says: good.');
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'constructor toString' } });
    expect(screen.getByTestId('verdict').textContent).toBe('Model A says: neither. Model B says: neither.');
  });
});
