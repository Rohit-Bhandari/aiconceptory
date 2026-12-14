// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { OptimizerRace } from '@/components/lesson/OptimizerRace';

afterEach(cleanup);
const text = (id: string) => screen.getByTestId(id).textContent ?? '';

describe('OptimizerRace', () => {
  it('draws four paths and starts on the bowl at 30 steps', () => {
    render(<OptimizerRace />);
    expect(document.querySelectorAll('polyline')).toHaveLength(4);
    expect(screen.getByLabelText(/Steps/)).toHaveProperty('value', '30');
    // SGD at lr 0.07 after 30 steps is at (-0.204, 0.0001): loss 0.0208, as in PyTorch.
    expect(text('loss-sgd')).toBe('0.0208');
  });

  it('plain SGD blows up at 4x the learning rate while Adam survives', () => {
    render(<OptimizerRace />);
    fireEvent.click(screen.getByRole('button', { name: '4' }));
    fireEvent.change(screen.getByLabelText(/Steps/), { target: { value: '60' } });
    expect(text('status-sgd')).toBe('blew up');
    expect(text('status-adam')).not.toBe('blew up');
    expect(text('status-rmsprop')).not.toBe('blew up');
  });

  it('on two valleys, SGD stops in the shallow one and momentum reaches the deeper one', () => {
    render(<OptimizerRace />);
    fireEvent.click(screen.getByRole('button', { name: 'Two valleys (non-convex)' }));
    expect(text('status-sgd')).toBe('stuck in the shallow valley');
    expect(text('status-momentum')).toBe('reached the minimum');
  });

  it('resets the step count when the surface changes', () => {
    render(<OptimizerRace />);
    fireEvent.click(screen.getByRole('button', { name: 'Curved valley (Rosenbrock)' }));
    expect(screen.getByLabelText(/Steps/)).toHaveProperty('value', '500');
    expect(screen.getByRole('status').textContent).toMatch(/curved/);
  });
});
