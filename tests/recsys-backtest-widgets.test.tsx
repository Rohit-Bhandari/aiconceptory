// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { RecommenderExplorer } from '@/components/lesson/RecommenderExplorer';
import { BacktestExplorer } from '@/components/lesson/BacktestExplorer';

afterEach(cleanup);
const text = (id: string) => screen.getByTestId(id).textContent ?? '';
const status = () => screen.getByRole('status').textContent ?? '';

describe('RecommenderExplorer', () => {
  it('starts near the average and learns a good fit with 2 factors', () => {
    render(<RecommenderExplorer />);
    expect(text('sweeps')).toBe('0');
    expect(status()).toMatch(/average training rating, 3\.23/);
    expect(text('cell-0-0')).toBe('3');
    fireEvent.click(screen.getByRole('button', { name: 'Train 100 sweeps' }));
    expect(text('sweeps')).toBe('100');
    expect(text('train')).toBe('0.17');
    expect(text('test')).toBe('0.46');
    expect(text('cell-0-2')).toBe('4.6 (5)');
    expect(status()).toMatch(/sorts the films into tastes/);
  });

  it('underfits with one factor and overfits with three', () => {
    render(<RecommenderExplorer />);
    fireEvent.click(screen.getByLabelText('1'));
    fireEvent.click(screen.getByRole('button', { name: 'Train 100 sweeps' }));
    expect(text('test')).toBe('1.29');
    expect(status()).toMatch(/underfitting/);
    fireEvent.click(screen.getByLabelText('3'));
    expect(text('sweeps')).toBe('0');
    fireEvent.click(screen.getByRole('button', { name: 'Train 100 sweeps' }));
    expect(Number(text('train'))).toBeLessThan(0.1);
    expect(Number(text('test'))).toBeGreaterThan(1.3);
    expect(status()).toMatch(/Overfitting/);
  });

  it('heavy regularisation shrinks everything towards the average', () => {
    render(<RecommenderExplorer />);
    fireEvent.change(screen.getByLabelText(/Regularisation/), { target: { value: '5' } });
    expect(text('lam')).toBe('10');
    fireEvent.click(screen.getByRole('button', { name: 'Train 100 sweeps' }));
    expect(text('test')).toBe('1.68');
    expect(status()).toMatch(/Strong regularisation/);
  });

  it('recommends unrated films for the chosen person', () => {
    render(<RecommenderExplorer />);
    fireEvent.click(screen.getByRole('button', { name: 'Train 100 sweeps' }));
    expect(screen.getByTestId('recs').querySelectorAll('li')).toHaveLength(4);
    expect(screen.getByTestId('recs').textContent).toMatch(/^Steel Storm/);
    fireEvent.change(screen.getByLabelText('Recommend for'), { target: { value: '2' } });
    expect(screen.getByTestId('recs').querySelectorAll('li')).toHaveLength(0);
  });
});

describe('BacktestExplorer', () => {
  it('shuffled folds favour the leaky rule; forward folds reverse the ranking', () => {
    render(<BacktestExplorer />);
    expect(Number(text('mae-interp'))).toBeLessThan(Number(text('mae-naive')));
    expect(Number(text('mae-interp'))).toBeLessThan(Number(text('mae-seasonal')));
    expect(status()).toMatch(/Fill in from neighbours" looks best/);
    fireEvent.click(screen.getByLabelText('Expanding window'));
    expect(text('mae-seasonal')).toBe('3.28');
    expect(text('mae-interp')).toBe('5.21');
    expect(text('mae-naive')).toBe('5.21');
    expect(status()).toMatch(/Same day last week" wins/);
    fireEvent.click(screen.getByLabelText('Sliding window (28 days)'));
    expect(text('mae-seasonal')).toBe('3.28');
  });

  it('selects folds and rules', () => {
    render(<BacktestExplorer />);
    fireEvent.click(screen.getByLabelText('Expanding window'));
    fireEvent.click(screen.getByRole('button', { name: 'Fold 3' }));
    expect(screen.getByRole('button', { name: 'Fold 3' }).getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(screen.getByLabelText('Show Same day last week'));
    expect(screen.getByRole('img', { name: /fold 3.*Same day last week/ })).toBeTruthy();
  });
});
