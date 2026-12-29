import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { WhoListens } from '@/components/lesson/WhoListens';
import { train, type Sentence } from '@/lib/wholistens';
import ref from './fixtures/wholistens-ref.json';

afterEach(cleanup);
describe('WhoListens', () => {
  it('learns the same as the independent model', () => {
    for (const [k, want] of Object.entries(ref)) {
      const m = train({ every: k[0] === '1', synonyms: k[1] === '1', nothing: k[2] === '1' });
      for (const [s, p] of Object.entries(want)) m.ask(s as Sentence).forEach((v, i) => expect(v).toBeCloseTo(p[i], 8));
    }
  });
  it('ignores the words until it has needed them', () => {
    render(<WhoListens />);
    const text = (id: string) => screen.getByTestId(id).textContent;
    expect(text('passed')).toContain('2 of the 5');
    fireEvent.click(screen.getByText('Take the cup'));
    expect(text('verdict')).toContain('It switches on the stove, and is 99% sure');
    screen.getAllByRole('checkbox').forEach((c) => fireEvent.click(c));
    expect(text('verdict')).toContain('It does what was said');
    expect(text('passed')).toContain('5 of the 5');
  });
});
