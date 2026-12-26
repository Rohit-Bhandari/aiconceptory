import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { ThreeDesigns } from '@/components/lesson/ThreeDesigns';
import { VotingPanel } from '@/components/lesson/VotingPanel';
import { designs, winner } from '@/lib/designs';
import { vote } from '@/lib/panel';
import designsRef from './fixtures/designs-ref.json';
import panelRef from './fixtures/panel-ref.json';

afterEach(cleanup);

describe('designs', () => {
  it('matches the Python reference', () => {
    for (const [failure, usual, ...rest] of designsRef as number[][]) {
      const d = designs(usual / 100, failure);
      d.forEach((x, i) => {
        expect(x.cost).toBeCloseTo(rest[i], 6);
        expect(x.solved).toBeCloseTo(rest[3 + i], 10);
      });
    }
  });

  it('chooses the workflow for cheap or usual tasks, the agent for unknown ones, and the mixture between', () => {
    for (let u = 0; u <= 10; u++) expect(winner(u / 10, 0.1)).toBe(0);
    expect([1, 0.9, 0.5, 0].map((u) => winner(u, 10))).toEqual([0, 2, 2, 1]);
  });

  it('shows the numbers of the lesson', () => {
    render(<ThreeDesigns />);
    const status = screen.getByTestId('three-designs');
    expect(status.textContent).toContain('Workflow for everything, 320 dollars');
    fireEvent.change(screen.getByRole('slider'), { target: { value: '90' } });
    expect(status.textContent).toContain('Workflow, agent for the rest, 679 dollars');
    expect(screen.getByText(/1,370 dollars/)).toBeTruthy();
    fireEvent.change(screen.getByRole('slider'), { target: { value: '0' } });
    expect(status.textContent).toContain('Agent for everything');
    fireEvent.click(screen.getByText(/Sorting newsletters/));
    expect(status.textContent).toContain('Workflow for everything');
  });
});

describe('voting', () => {
  it('matches the Python reference', () => {
    for (const [same, needed, caught, accused] of panelRef as number[][]) {
      const v = vote(needed, same > 0);
      expect(v.caught).toBeCloseTo(caught, 8);
      expect(v.accused).toBeCloseTo(accused, 8);
    }
  });

  it('shows that equal mistakes do not cancel out', () => {
    render(<VotingPanel />);
    const status = screen.getByTestId('voting-panel');
    expect(status.textContent).toContain('Caught: 50 of 50. Wrongly accused: 389');
    fireEvent.change(screen.getByRole('slider'), { target: { value: '3' } });
    expect(status.textContent).toContain('Caught: 42 of 50. Wrongly accused: 8');
    fireEvent.click(screen.getByText('Same mistakes'));
    expect(status.textContent).toContain('Caught: 37 of 50. Wrongly accused: 69');
  });
});
