import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { WhoHoldsWhat } from '@/components/lesson/WhoHoldsWhat';
import { perCard, sent, type Method } from '@/lib/whoholdswhat';
import ref from './fixtures/whoholdswhat-ref.json';

describe('who holds what', () => {
  it('agrees with handing out the numbers one by one, for all 64 settings', () => {
    expect(ref).toHaveLength(64);
    for (const r of ref) {
      const p = perCard(r.method as Method, r.cards, r.billions);
      for (const k of ['weights', 'gradients', 'optimiser', 'total'] as const) expect(p[k]).toBeCloseTo(r[k], 3);
      expect(p.fits).toBe(r.fits);
      expect(sent(r.method as Method, r.cards, r.billions)).toBeCloseTo(r.sent, 3);
    }
  });
  it('shows that more cards do not help with DDP, but do with sharing', () => {
    render(<WhoHoldsWhat />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('112 GB of 60. It does not fit.');
    expect(verdict()).toContain('More cards do not help here.');
    fireEvent.click(screen.getByLabelText('ZeRO 1: split the optimiser'));
    expect(verdict()).toContain('39 GB of 60. It fits. Per step, each card sends 25 GB');
    fireEvent.click(screen.getByLabelText('ZeRO 3 / FSDP: and the weights'));
    expect(verdict()).toContain('14 GB of 60. It fits. Per step, each card sends 37 GB');
    fireEvent.click(screen.getByLabelText('70 billion'));
    expect(verdict()).toContain('140 GB of 60. It does not fit.');
    fireEvent.click(screen.getByLabelText('64'));
    expect(verdict()).toContain('18 GB of 60. It fits.');
  });
});
