import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { InvoiceDesk } from '@/components/lesson/InvoiceDesk';
import { morning } from '@/lib/invoicedesk';
import ref from './fixtures/invoicedesk-ref.json';

afterEach(cleanup);
describe('InvoiceDesk', () => {
  it('matches the independent reference for every setting', () => {
    for (const [k, want] of Object.entries(ref)) {
      const [c, t] = k.split('-');
      const { person, needless, slips, gone } = morning({ sum: c[0] === '1', checksum: c[1] === '1', known: c[2] === '1', seen: c[3] === '1' }, Number(t));
      expect({ person, needless, slips, gone }).toEqual(want);
    }
  });
  it('only the known account stops the thief, and nothing stops the date', () => {
    render(<InvoiceDesk />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('18,600 euros are gone');
    fireEvent.change(screen.getByRole('slider'), { target: { value: '99' } });
    expect(verdict()).toContain('most expensive one got through');
    fireEvent.change(screen.getByRole('slider'), { target: { value: '100' } });
    expect(verdict()).toContain('Everything goes to a person');
    fireEvent.change(screen.getByRole('slider'), { target: { value: '50' } });
    const [sum, , known, seen] = screen.getAllByRole('checkbox');
    fireEvent.click(known);
    expect(verdict()).toContain('big one is stopped');
    fireEvent.click(sum);
    fireEvent.click(seen);
    expect(verdict()).toContain('Only the American date');
  });
});
