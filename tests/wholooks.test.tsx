import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { WhoLooks } from '@/components/lesson/WhoLooks';
import { score, type Model, type View } from '@/lib/wholooks';
import ref from './fixtures/wholooks-ref.json';

afterEach(cleanup);
describe('WhoLooks', () => {
  it('matches the independent reference', () => {
    for (const [k, want] of Object.entries(ref)) expect(score(k.slice(-1) as Model, k.slice(0, -1) as View)).toBe(want);
  });
  it('only the odd pictures tell the three models apart', () => {
    render(<WhoLooks />);
    expect(screen.getAllByText('6 of 6')).toHaveLength(3);
    fireEvent.click(screen.getByLabelText('No picture at all'));
    expect(screen.getByTestId('verdict').textContent).toContain('answer all the same');
    fireEvent.click(screen.getByLabelText('Odd pictures'));
    expect(screen.getByText('3 of 6')).toBeTruthy();
    expect(screen.getAllByText('0 of 6')).toHaveLength(1);
  });
});
