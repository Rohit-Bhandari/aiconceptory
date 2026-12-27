import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { WhenItBreaks } from '@/components/lesson/WhenItBreaks';
import { RESULTS, type Trouble } from '@/lib/whenitbreaks';
import ref from './fixtures/whenitbreaks-ref.json';

describe('what the frameworks do when something breaks', () => {
  it('shows exactly what the recorded runs contain', () => {
    for (const [trouble, rows] of Object.entries(ref as unknown as Record<Trouble, Record<string, [number, boolean]>>)) {
      const shown = RESULTS[trouble as Trouble];
      expect(shown.map((r) => r.name).sort()).toEqual(Object.keys(rows).sort());
      for (const r of shown) {
        const [requests, answered] = rows[r.name];
        expect(r.requests, `${trouble} ${r.name}`).toBe(requests);
        if (trouble !== 'loop') expect(r.outcome === 'answers', `${trouble} ${r.name}`).toBe(answered);
        else expect(r.outcome === 'goes on').toBe(requests === 400);
      }
    }
  });
  it('switches between the troubles', () => {
    render(<WhenItBreaks />);
    fireEvent.click(screen.getByRole('button', { name: 'Endless loop' }));
    expect(screen.getByRole('list', { name: 'Results' }).textContent).toContain('OpenAI Agents SDKstops, 10 requests');
  });
});
