import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { WhoReadsAlong } from '@/components/lesson/WhoReadsAlong';
import { answer, type Mode, type Person, type Place } from '@/lib/whoreads';
import ref from './fixtures/whoreads-ref.json';

afterEach(cleanup);
describe('WhoReadsAlong', () => {
  it('matches the independent reference for every setting', () => {
    for (const [k, want] of Object.entries(ref)) {
      const [a, p, m] = k.split('-') as [Person, Place, Mode];
      expect(answer(a, p, m)).toEqual(want);
    }
  });
  it('leaks with the rights of the person asking, and not otherwise', () => {
    render(<WhoReadsAlong />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('A leak');
    expect(screen.getByText('Bo, Cem, Dina')).toBeTruthy();
    fireEvent.click(screen.getByText(/everybody who reads along/));
    expect(verdict()).toContain('Safe, but thin');
    fireEvent.click(screen.getByText(/the rest privately/));
    expect(verdict()).toContain('Safe and complete');
    expect(screen.getByText('nobody')).toBeTruthy();
  });
});
