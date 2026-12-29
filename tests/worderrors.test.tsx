import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { WordErrors } from '@/components/lesson/WordErrors';
import { SAID, score } from '@/lib/worderrors';
import ref from './fixtures/worderrors-ref.json';

afterEach(cleanup);
describe('WordErrors', () => {
  it('matches the independent reference', () => {
    for (const c of ref) {
      const r = score(SAID, c.t, c.fair);
      expect(r.n).toBe(c.n);
      expect(r.sub + r.del + r.ins).toBe(c.s + c.d + c.i);
      expect(r.del - r.ins).toBe(c.d - c.i);
      expect(r.ops.filter((o) => o.ref).length).toBe(c.n);
    }
  });
  it('shows that the smallest number can be the worst mistake', () => {
    render(<WordErrors />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('42% word errors, and nothing is wrong');
    fireEvent.click(screen.getByRole('checkbox'));
    expect(verdict()).toContain('0% word errors');
    fireEvent.click(screen.getAllByRole('radio')[1]);
    expect(verdict()).toContain('Only 8% word errors, and one of the two dangerous');
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'give her tablets' } });
    expect(verdict()).toContain('75% word errors');
  });
});
