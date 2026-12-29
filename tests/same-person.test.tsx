import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { SamePerson } from '@/components/lesson/SamePerson';
import { resolve } from '@/lib/sameperson';
import ref from './fixtures/sameperson-ref.json';

afterEach(cleanup);
describe('SamePerson', () => {
  it('matches the independent reference for every setting', () => {
    for (const [k, want] of Object.entries(ref)) {
      const [line, flags] = k.split('-');
      expect(resolve(Number(line), flags[0] === '1', flags[1] === '1')).toEqual(want);
    }
  });
  it('is never perfect', () => {
    for (const v of Object.values(ref)) expect(v.wrong + v.missed).toBeGreaterThan(0);
  });
  it('reacts to the clues', () => {
    render(<SamePerson />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('Strangers');
    fireEvent.click(screen.getByLabelText(/Rare names/));
    fireEvent.change(screen.getByRole('slider'), { target: { value: '7' } });
    expect(verdict()).toContain('Nearly');
    fireEvent.click(screen.getByLabelText(/Look at the years/));
    expect(verdict()).toContain('One mistake');
    fireEvent.click(screen.getByLabelText(/who it really was/));
    expect(screen.getAllByText('person A')).toHaveLength(3);
  });
});
