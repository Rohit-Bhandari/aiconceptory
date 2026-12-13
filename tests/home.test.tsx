import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { LossLandscape } from '@/components/home/LossLandscape';
import { ContinueCard } from '@/components/home/ContinueCard';
import { setLastVisited } from '@/lib/progress';

function mockReducedMotion(reduce: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: reduce && query.includes('reduce'),
    media: query,
    addEventListener() {},
    removeEventListener() {},
  }));
}

beforeEach(() => localStorage.clear());
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('LossLandscape', () => {
  it('starts still, with a labelled learning-rate slider showing its value', () => {
    render(<LossLandscape />);
    const slider = screen.getByLabelText('Learning rate');
    expect(slider.getAttribute('aria-valuetext')).toBe('0.1');
    expect(screen.getByText(/press play or move the slider/i)).toBeTruthy();
    expect(screen.getByText(/^Step 0 /)).toBeTruthy();
  });

  it('under reduced motion jumps straight to the end of the run', () => {
    mockReducedMotion(true);
    render(<LossLandscape />);
    fireEvent.click(screen.getByRole('button', { name: 'Play' }));
    expect(screen.getByText(/settling into the valley/i)).toBeTruthy();
    expect(screen.getByText(/^Step 100 of 100/)).toBeTruthy();
  });

  it('describes a huge learning rate as overshooting and a tiny one as too slow', () => {
    mockReducedMotion(true);
    render(<LossLandscape />);
    const slider = screen.getByLabelText('Learning rate');
    fireEvent.change(slider, { target: { value: '1000' } });
    expect(slider.getAttribute('aria-valuetext')).toBe('1.2');
    expect(screen.getByText(/overshooting/i)).toBeTruthy();
    fireEvent.change(slider, { target: { value: '0' } });
    expect(slider.getAttribute('aria-valuetext')).toBe('0.001');
    expect(screen.getByText(/too slow/i)).toBeTruthy();
  });

  it('Reset returns to the still start state', () => {
    mockReducedMotion(true);
    render(<LossLandscape />);
    fireEvent.click(screen.getByRole('button', { name: 'Play' }));
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByText(/press play or move the slider/i)).toBeTruthy();
  });
});

describe('ContinueCard', () => {
  const titles = { '/learn/foundations/start-here': 'How GyanStack works' };

  it('renders nothing for a first-time visitor', () => {
    const { container } = render(<ContinueCard titles={titles} lessonIds={['start-here']} />);
    expect(container.innerHTML).toBe('');
  });

  it('links to the last lesson visited', () => {
    setLastVisited('/learn/foundations/start-here');
    render(<ContinueCard titles={titles} lessonIds={['start-here']} />);
    expect(screen.getByRole('heading', { name: 'Continue where you left off' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'How GyanStack works' }).getAttribute('href')).toBe(
      '/learn/foundations/start-here',
    );
  });
});
