import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { ClickTarget } from '@/components/lesson/ClickTarget';
import { CrashPoint } from '@/components/lesson/CrashPoint';
import { click, type Situation, type Way as Aim } from '@/lib/clicktarget';
import { counts, type Way } from '@/lib/crashpoint';
import clicks from './fixtures/click-ref.json';
import crashes from './fixtures/crash-ref.json';

afterEach(cleanup);

describe('crash point', () => {
  it('matches the Python reference', () => {
    expect(crashes).toHaveLength(12);
    for (const [k, way, quotes, choose, order, mail] of crashes) expect(counts(k as number, way as Way)).toEqual({ quotes, choose, order, mail });
  });

  it('shows that a status alone is not enough', () => {
    render(<CrashPoint />);
    const status = screen.getByTestId('crash-point');
    expect(status.textContent).toContain('ordered twice');
    fireEvent.click(screen.getByText('Status after each step'));
    expect(status.textContent).toBe('The parts are ordered twice.');
    fireEvent.click(screen.getByText('Status and a fixed number'));
    expect(status.textContent).toContain('exactly once');
  });
});

describe('click target', () => {
  it('matches the Python reference', () => {
    expect(clicks).toHaveLength(8);
    for (const [way, situation, hit] of clicks) expect(click(way as Aim, situation as Situation).hit).toBe(hit);
  });

  it('shows the strength and the weakness of both', () => {
    render(<ClickTarget />);
    const status = screen.getByTestId('click-target');
    expect(status.textContent).toContain('It hits it');
    fireEvent.click(screen.getByText('A banner appears'));
    expect(status.textContent).toContain('It hits "Buy insurance"');
    fireEvent.click(screen.getByText('Name of the element'));
    expect(status.textContent).toContain('It hits it');
    fireEvent.click(screen.getByText('Choose a seat on the map'));
    expect(status.textContent).toContain('does not find it');
  });
});
