import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { WorldKitchen } from '@/components/lesson/WorldKitchen';
import { all, search } from '@/lib/worldkitchen';
import ref from './fixtures/worldkitchen-ref.json';

afterEach(cleanup);
describe('WorldKitchen', () => {
  it('matches the independent reference for every setting', () => {
    for (const [k, want] of Object.entries(ref)) {
      const [a, b, w] = k.split('-').map(Number);
      const s = { neutral: a === 1, bonus: b, words: w === 1 };
      const r = all(s);
      for (const l of ['en', 'de', 'fi', 'sw'] as const) expect(r.per[l]).toBeCloseTo(want[l], 8);
      expect(r.average).toBeCloseTo(want.avg, 8);
      expect(search('fi', s).slice(0, 5)).toEqual(want.top_fi);
    }
  });
  it('shows the average hiding Swahili, and the words repairing it', () => {
    render(<WorldKitchen />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('Now look at Swahili');
    const [neutral, words] = screen.getAllByRole('checkbox');
    fireEvent.click(neutral);
    fireEvent.change(screen.getByRole('slider'), { target: { value: '6' } });
    expect(verdict()).toContain('Time for cake');
    fireEvent.click(words);
    fireEvent.change(screen.getByRole('slider'), { target: { value: '0' } });
    expect(verdict()).toContain('Good for everybody');
    fireEvent.change(screen.getByRole('slider'), { target: { value: '30' } });
    expect(screen.getByTestId('results').textContent).toContain('Pulla');
  });
});
