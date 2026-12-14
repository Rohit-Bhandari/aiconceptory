// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { WindowExplorer } from '@/components/lesson/WindowExplorer';

afterEach(cleanup);

const resultColumn = () =>
  within(screen.getByRole('table'))
    .getAllByRole('row')
    .slice(1)
    .map((r) => r.lastElementChild?.textContent);

describe('WindowExplorer', () => {
  it('starts on RANK per customer and shows the SQL', () => {
    render(<WindowExplorer />);
    expect(screen.getByText('RANK() OVER (PARTITION BY customer ORDER BY amount DESC)')).toBeTruthy();
    expect(resultColumn()).toEqual(['1', '1', '3', '1', '2', '1', '2']);
  });

  it('switches function and partitioning', () => {
    render(<WindowExplorer />);
    fireEvent.click(screen.getByRole('radio', { name: /DENSE_RANK/ }));
    expect(resultColumn()).toEqual(['1', '1', '2', '1', '2', '1', '2']);
    fireEvent.click(screen.getByRole('checkbox', { name: /PARTITION BY customer/ }));
    expect(screen.getByText('DENSE_RANK() OVER (ORDER BY amount DESC)')).toBeTruthy();
    expect(resultColumn()).toHaveLength(7);
  });

  it('shows NULL for the first LAG in each customer', () => {
    render(<WindowExplorer />);
    fireEvent.click(screen.getByRole('radio', { name: /LAG/ }));
    expect(resultColumn().filter((v) => v === 'NULL')).toHaveLength(3);
    expect(screen.getByRole('status').textContent).toMatch(/previous row/);
  });
});
