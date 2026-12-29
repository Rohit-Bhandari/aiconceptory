import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { GreedyNeighbour } from '@/components/lesson/GreedyNeighbour';
import { simulate, type Rule } from '@/lib/greedyneighbour';
import ref from './fixtures/greedyneighbour-ref.json';

afterEach(cleanup);
describe('GreedyNeighbour', () => {
  it('matches the independent reference for every setting', () => {
    for (const [k, want] of Object.entries(ref)) {
      const [rule, cut] = k.split('-');
      const { busy, ...mine } = simulate(rule as Rule, cut === '1');
      const { busy: b, ...others } = want;
      expect(mine).toEqual(others);
      expect(busy).toBeCloseTo(b, 9);
    }
  });
  it('leads from the endless wait to a fair queue', () => {
    render(<GreedyNeighbour />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('wheelchair is waiting');
    const [, wall, requests, work] = screen.getAllByRole('radio');
    fireEvent.click(wall);
    expect(verdict()).toContain('39% of the cards stand idle');
    fireEvent.click(requests);
    expect(verdict()).toContain('Translation is not');
    fireEvent.click(work);
    expect(verdict()).toContain('a few seconds');
    fireEvent.click(screen.getByRole('checkbox'));
    expect(verdict()).toContain('Good for everybody');
  });
});
