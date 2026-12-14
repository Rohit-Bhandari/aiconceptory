// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { JoinExplorer } from '@/components/lesson/JoinExplorer';

afterEach(cleanup);

const resultRows = () => within(screen.getByRole('table', { name: /result/i })).getAllByRole('row').slice(1);
const summary = () => screen.getByRole('status').textContent ?? '';

describe('JoinExplorer', () => {
  it('starts on a left join and shows its pandas code', () => {
    render(<JoinExplorer />);
    expect((screen.getByRole('radio', { name: 'left' }) as HTMLInputElement).checked).toBe(true);
    expect(screen.getByText('customers.merge(orders, on="customer_id", how="left")')).toBeTruthy();
    expect(resultRows()).toHaveLength(5);
    expect(summary()).toMatch(/5 rows/);
  });

  it('changes the result when another join is picked', () => {
    render(<JoinExplorer />);
    fireEvent.click(screen.getByRole('radio', { name: 'inner' }));
    expect(resultRows()).toHaveLength(3);
    fireEvent.click(screen.getByRole('radio', { name: 'outer' }));
    expect(resultRows()).toHaveLength(6);
    expect(summary()).toMatch(/An outer join keeps/);
  });

  it('shows missing values as NaN in pandas and NULL in SQL', () => {
    render(<JoinExplorer />);
    expect(screen.getAllByText('NaN').length).toBeGreaterThan(0);
    cleanup();
    render(<JoinExplorer language="sql" />);
    expect(screen.getAllByText('NULL').length).toBeGreaterThan(0);
    expect(screen.getByText(/LEFT JOIN orders/)).toBeTruthy();
  });

  it('shows what pandas prints: floats where a column gained NaN, and left_only/right_only labels', () => {
    render(<JoinExplorer />);
    const table = screen.getByRole('table', { name: /result/i });
    expect(within(table).getByText('101.0')).toBeTruthy();
    expect(within(table).getAllByText('left_only')).toHaveLength(2);
    fireEvent.click(screen.getByRole('radio', { name: 'inner' }));
    expect(within(screen.getByRole('table', { name: /result/i })).getByText('101')).toBeTruthy();
  });

  it('warns about row multiplication when a customer is duplicated', () => {
    render(<JoinExplorer />);
    fireEvent.click(screen.getByRole('radio', { name: 'inner' }));
    fireEvent.click(screen.getByRole('checkbox', { name: /appears twice/i }));
    expect(resultRows()).toHaveLength(5);
    expect(summary()).toMatch(/validate="one_to_many"/);
  });
});
