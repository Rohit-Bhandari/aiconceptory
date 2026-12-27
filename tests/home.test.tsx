import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { act, render, screen, fireEvent, cleanup } from '@testing-library/react';
import { LEARNING_RATES, LossLandscape } from '@/components/home/LossLandscape';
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
    fireEvent.change(slider, { target: { value: String(LEARNING_RATES.length - 1) } });
    expect(slider.getAttribute('aria-valuetext')).toBe('1.2');
    expect(screen.getByText(/overshooting/i)).toBeTruthy();
    fireEvent.change(slider, { target: { value: '0' } });
    expect(slider.getAttribute('aria-valuetext')).toBe('0.001');
    expect(screen.getByText(/too slow/i)).toBeTruthy();
  });

  it('changes the learning rate on every step of the slider, so arrow keys always do something', () => {
    mockReducedMotion(true);
    render(<LossLandscape />);
    const slider = screen.getByLabelText('Learning rate') as HTMLInputElement;
    expect(slider.getAttribute('aria-valuetext')).toBe('0.1');
    const seen = new Set(['0.1']);
    for (let i = 0; i < 5; i++) {
      fireEvent.change(slider, { target: { value: String(Number(slider.value) + 1) } });
      const text = slider.getAttribute('aria-valuetext')!;
      expect(seen.has(text)).toBe(false);
      seen.add(text);
    }
    expect(new Set(LEARNING_RATES).size).toBe(LEARNING_RATES.length);
    expect([...LEARNING_RATES].sort((a, b) => a - b)).toEqual(LEARNING_RATES);
    for (const lr of [0.001, 0.1, 1, 1.1, 1.2]) expect(LEARNING_RATES).toContain(lr);
  });

  it('says only "Rolling…" while the ball is moving, and gives the verdict at the end', () => {
    mockReducedMotion(false);
    render(<LossLandscape />);
    fireEvent.click(screen.getByRole('button', { name: 'Play' }));
    expect(screen.getByText('Rolling…')).toBeTruthy();
    expect(screen.queryByText(/settling into the valley/i)).toBeNull();
  });

  it('survives an animation frame stamped before Play was pressed', () => {
    // Browsers give rAF the frame's start time, which can be earlier than performance.now() at Play.
    mockReducedMotion(false);
    const frames: FrameRequestCallback[] = [];
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => frames.push(cb));
    vi.stubGlobal('cancelAnimationFrame', () => {});
    render(<LossLandscape />);
    const beforePlay = performance.now() - 1; // fixed before the click, so a busy computer cannot push it past Play
    fireEvent.click(screen.getByRole('button', { name: 'Play' }));
    expect(() => act(() => frames.at(-1)!(beforePlay))).not.toThrow();
    expect(screen.getByText('Rolling…')).toBeTruthy();
    expect(screen.getByText(/^Step 0 /)).toBeTruthy();
  });

  it('Reset returns to the still start state and never drops keyboard focus', () => {
    mockReducedMotion(true);
    render(<LossLandscape />);
    const reset = screen.getByRole('button', { name: 'Reset' });
    expect(reset.getAttribute('aria-disabled')).toBe('true');
    fireEvent.click(screen.getByRole('button', { name: 'Play' }));
    expect(reset.getAttribute('aria-disabled')).toBe('false');
    reset.focus();
    fireEvent.click(reset);
    expect(screen.getByText(/press play or move the slider/i)).toBeTruthy();
    expect(reset.hasAttribute('disabled')).toBe(false);
    expect(document.activeElement).toBe(reset);
  });

  it('keeps the caption as the last child of the figure', () => {
    const { container } = render(<LossLandscape />);
    const figure = container.querySelector('figure')!;
    expect(figure.lastElementChild!.tagName).toBe('FIGCAPTION');
  });
});

describe('ContinueCard', () => {
  const titles = { '/learn/foundations/start-here': 'How AIConceptory works' };

  it('renders nothing for a first-time visitor', () => {
    const { container } = render(<ContinueCard titles={titles} lessonIds={['start-here']} />);
    expect(container.innerHTML).toBe('');
  });

  it('links to the last lesson visited', () => {
    setLastVisited('/learn/foundations/start-here');
    render(<ContinueCard titles={titles} lessonIds={['start-here']} />);
    expect(screen.getByText('Continue where you left off')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'How AIConceptory works' }).getAttribute('href')).toBe(
      '/learn/foundations/start-here',
    );
  });

  it('renders nothing when the last page is not a known lesson', () => {
    setLastVisited('/learn/foundations/renamed-lesson');
    const { container } = render(<ContinueCard titles={titles} lessonIds={['start-here']} />);
    expect(container.innerHTML).toBe('');
  });
});
