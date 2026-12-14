// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { SampleSizeExplorer } from '@/components/lesson/SampleSizeExplorer';
import { PeekingSimulator } from '@/components/lesson/PeekingSimulator';

afterEach(cleanup);
const text = (id: string) => screen.getByTestId(id).textContent ?? '';
const status = () => screen.getByRole('status').textContent ?? '';

describe('SampleSizeExplorer', () => {
  it('starts at 10% → 11% with 14,751 users per group', () => {
    render(<SampleSizeExplorer />);
    expect(text('n')).toBe('14,751');
    expect(text('days')).toBe('3');
  });

  it('a 20% lift needs about a quarter of the users', () => {
    render(<SampleSizeExplorer />);
    fireEvent.click(screen.getByRole('button', { name: '+20%' }));
    expect(text('n')).toBe('3,841');
  });

  it('warns when the test would take months', () => {
    render(<SampleSizeExplorer />);
    fireEvent.click(screen.getByRole('button', { name: '1%' }));
    fireEvent.click(screen.getByRole('button', { name: '+2%' }));
    fireEvent.change(screen.getByLabelText(/Users per day/), { target: { value: '1000' } });
    expect(status()).toMatch(/too small/);
  });
});

describe('PeekingSimulator', () => {
  it('shows inflated false positives when peeking 10 times', () => {
    render(<PeekingSimulator />);
    expect(text('peeking')).toBe('20.1%');
    expect(Number(text('once').replace('%', ''))).toBeLessThan(7);
  });

  it('both rules agree with a single look', () => {
    render(<PeekingSimulator />);
    fireEvent.click(screen.getByRole('button', { name: '1' }));
    expect(text('peeking')).toBe(text('once'));
    expect(status()).toMatch(/as promised/);
  });
});
