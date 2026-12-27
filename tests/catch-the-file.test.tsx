import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CatchTheFile } from '@/components/lesson/CatchTheFile';
import { alarms, FILES } from '@/lib/catchthefile';
import ref from './fixtures/catchthefile-ref.json';

describe('catch the file', () => {
  it('agrees with pandas on real rows, for all 64 settings and 8 files', () => {
    expect(ref.out).toHaveLength(64);
    for (const o of ref.out)
      for (const f of FILES) {
        const c = { schema: o.schema, empty: o.empty, unique: o.unique, limit: o.tol, calendar: o.cal };
        expect(alarms(f, c)).toEqual((o.alarms as Record<string, string[]>)[f.k]);
      }
  });
  it('trades missed files against false alarms, and never finds the scale', () => {
    render(<CatchTheFile />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('Everything goes through');
    for (const l of ['Are all columns there?', 'At most 2% empty cells', 'Each number only once']) fireEvent.click(screen.getByLabelText(l));
    expect(verdict()).toContain('3 of 6 broken files stopped, no false alarm');
    fireEvent.click(screen.getByLabelText('5%'));
    expect(verdict()).toContain('5 of 6 broken files stopped, 2 false alarms');
    fireEvent.click(screen.getByLabelText('70%'));
    expect(verdict()).toContain('4 of 6 broken files stopped, no false alarm');
    fireEvent.click(screen.getByLabelText('20%'));
    expect(verdict()).toContain('5 of 6 broken files stopped, 1 false alarm.');
    fireEvent.click(screen.getByLabelText('Before Christmas, compare with last year'));
    expect(verdict()).toContain('5 of 6 broken files stopped, no false alarm. More is not possible here');
  });
});
