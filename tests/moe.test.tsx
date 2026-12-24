// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MoeRouter } from '@/components/lesson/MoeRouter';
import data from '@/lib/data/moe-router.json';
import { route } from '@/lib/moe';
import ref from './fixtures/moe-router-ref.json';

afterEach(cleanup);

describe('routing matches the Python reference', () => {
  it('for every setting', () => {
    for (const r of ref) {
      const s = route(data.scores, data.preference, r.k, r.skew, r.cap);
      expect(s.chosen).toEqual(r.chosen);
      expect(s.kept).toEqual(r.kept);
      expect(s.load).toEqual(r.load);
      expect(s.dropped).toBe(r.dropped);
      expect(s.load.reduce((a, b) => a + b, 0) + s.dropped).toBe(data.scores.length * r.k);
      if (s.room) expect(Math.max(...s.load)).toBeLessThanOrEqual(s.room);
    }
  });
});

describe('MoeRouter', () => {
  const loads = () => screen.getAllByTestId('load').map((x) => Number(x.textContent));
  it('shows overload, drops and idle experts', () => {
    render(<MoeRouter />);
    expect(loads().reduce((a, b) => a + b, 0)).toBe(64);
    fireEvent.click(screen.getByRole('button', { name: '1.0' }));
    expect(screen.getByTestId('moe-status').textContent).toContain('Dropped: 17 of 64');
    fireEvent.click(screen.getByRole('button', { name: 'Nearly collapsed' }));
    expect(screen.getByTestId('moe-status').textContent).toContain('2 experts get no tokens');
    fireEvent.change(screen.getByLabelText('Follow token'), { target: { value: '31' } });
    expect(screen.getByTestId('moe-status').textContent).toContain('Token 32 goes to expert');
  });
});
