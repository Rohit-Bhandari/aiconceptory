import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { HelperCost } from '@/components/lesson/HelperCost';
import { compare } from '@/lib/helpercost';
import reference from './fixtures/helpers-ref.json';

afterEach(cleanup);

describe('one agent or helpers', () => {
  it('matches the Python reference', () => {
    expect(reference).toHaveLength(12);
    for (const [n, background, report, price1, context1, rounds1, price2, context2, rounds2] of reference) {
      const { alone, helpers } = compare(n, background, report);
      expect([alone.price, alone.context, alone.rounds]).toEqual([price1, context1, rounds1]);
      expect([helpers.price, helpers.context, helpers.rounds]).toEqual([price2, context2, rounds2]);
    }
  });

  it('shows the three cases from the text', () => {
    render(<HelperCost />);
    const status = screen.getByTestId('helper-cost');
    expect(status.textContent).toContain('about the same');
    fireEvent.click(screen.getByText('3'));
    expect(status.textContent).toContain('1.4 times');
    fireEvent.click(screen.getByText('40'));
    expect(status.textContent).toContain('Helpers can do it');
    fireEvent.click(screen.getByText('Long: 5,000'));
    expect(status.textContent).toContain('Neither works');
    fireEvent.click(screen.getByText('12'));
    fireEvent.click(screen.getByText('Short: 500'));
    fireEvent.click(screen.getByText('20,000 tokens'));
    expect(status.textContent).toContain('2.0 times');
  });
});
