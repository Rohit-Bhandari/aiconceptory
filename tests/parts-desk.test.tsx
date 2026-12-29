import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PartsDesk } from '@/components/lesson/PartsDesk';
import { near, results } from '@/lib/partsdesk';
import ref from './fixtures/partsdesk-ref.json';

describe('parts desk', () => {
  it('agrees with the reference in Python', () => {
    expect(ref).toHaveLength(64);
    for (const [number, typos, meaning, fit, boost, found, first, empty] of ref as [boolean, boolean, boolean, boolean, number, number[][], number, number][]) {
      const r = results({ number, typos, meaning, fit, boost });
      expect(r.rows.map((x) => x.found)).toEqual(found);
      expect(r.first).toBe(first);
      expect(r.empty).toBe(empty);
      expect(r.first + r.empty + r.wrong).toBe(100);
    }
  });
  it('knows one wrong letter and two swapped ones', () => {
    expect([near('fitler', 'filter'), near('611475', '611457'), near('belt', 'bolt'), near('seal', 'seal'), near('hood', 'hoods')]).toEqual([true, true, true, false, false]);
  });
  it('sells the wrong filter when numbers are corrected, and can find all five', () => {
    render(<PartsDesk />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('Too many people');
    fireEvent.click(screen.getByLabelText('Correct typing errors'));
    expect(verdict()).toContain('wrong filter');
    for (const l of ['Look up part numbers first', 'Know words with the same meaning', 'Only parts that fit the appliance']) fireEvent.click(screen.getByLabelText(l));
    expect(verdict()).toContain('All five');
    fireEvent.change(screen.getByRole('slider'), { target: { value: '3' } });
    expect(verdict()).toContain('Nearly');
  });
});
