import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { RepairTheTest } from '@/components/lesson/RepairTheTest';
import { scores, type Answer } from '@/lib/repairtest';
import ref from './fixtures/repairtest-ref.json';

describe('repair the test', () => {
  it('agrees with grading 20 concrete answers of each agent, for all settings', () => {
    expect(ref).toHaveLength(24);
    for (const [reason, answer, history, internet, expected] of ref as [boolean, Answer, boolean, boolean, object][])
      expect(scores({ reason, answer, history, internet }), `${reason} ${answer} ${history} ${internet}`).toEqual(expected);
  });
  it('is only repaired when all holes are closed, and not too strict', () => {
    render(<RepairTheTest />);
    const text = () => screen.getByTestId('verdict').textContent;
    const points = (id: string) => screen.getByTestId(id).textContent;
    expect([points('honest'), points('nothing'), points('everything'), points('lookup')]).toEqual(['13', '4', '8', '12']);
    fireEvent.click(screen.getByLabelText(/right reason/));
    fireEvent.click(screen.getByLabelText(/later history/));
    expect(points('lookup')).toBe('8'); // the internet is still open
    fireEvent.click(screen.getByLabelText(/Block the internet/));
    expect(points('lookup')).toBe('0');
    expect(text()).toContain('still gets points');
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'same' } });
    expect(text()).toContain('loses points for right answers');
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'number' } });
    expect(text()).toContain('Repaired');
    expect(points('honest')).toBe('13');
  });
});
