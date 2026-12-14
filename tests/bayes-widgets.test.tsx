// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { BayesGrid } from '@/components/lesson/BayesGrid';
import { CoinEstimator } from '@/components/lesson/CoinEstimator';

afterEach(cleanup);
const text = (id: string) => screen.getByTestId(id).textContent ?? '';
const status = () => screen.getByRole('status').textContent ?? '';

describe('BayesGrid', () => {
  it('starts with the classic 1% / 90% / 95% case: about 15% of positives are real', () => {
    render(<BayesGrid />);
    expect(text('ppv')).toBe('15.4%');
    expect(text('npv')).toBe('99.89%');
    expect(status()).toMatch(/false alarms/);
    expect(document.querySelectorAll('circle')).toHaveLength(1000);
  });

  it('a more common condition makes a positive result trustworthy', () => {
    render(<BayesGrid />);
    fireEvent.change(screen.getByLabelText(/How common/), { target: { value: '7' } }); // 20%
    expect(text('ppv')).toBe('81.8%');
    expect(status()).toMatch(/more likely right/);
  });

  it('a more specific test also helps', () => {
    render(<BayesGrid />);
    fireEvent.change(screen.getByLabelText(/Specificity/), { target: { value: '0.999' } });
    expect(text('ppv')).toBe('90.1%');
  });
});

describe('CoinEstimator', () => {
  it('starts with 3 heads in 3 flips: MLE says always heads', () => {
    render(<CoinEstimator />);
    expect(text('mle')).toBe('1');
    expect(text('map')).toBe('1');
    expect(text('mean')).toBe('0.8');
    expect(status()).toMatch(/always/);
  });

  it('a prior pulls MAP towards 0.5', () => {
    render(<CoinEstimator />);
    fireEvent.click(screen.getByRole('button', { name: 'Weak: probably fair' }));
    expect(text('map')).toBe('0.636');
    fireEvent.click(screen.getByRole('button', { name: 'Strong: almost surely fair' }));
    expect(text('map')).toBe('0.515');
  });

  it('more data outweighs the prior', () => {
    render(<CoinEstimator />);
    fireEvent.click(screen.getByRole('button', { name: 'Weak: probably fair' }));
    fireEvent.change(screen.getByLabelText('Flips'), { target: { value: '300' } });
    fireEvent.change(screen.getByLabelText('Heads'), { target: { value: '210' } });
    expect(text('mle')).toBe('0.7');
    expect(text('map')).toBe('0.695');
  });

  it('reports MLE as undefined with no flips', () => {
    render(<CoinEstimator />);
    fireEvent.change(screen.getByLabelText('Flips'), { target: { value: '0' } });
    expect(text('mle')).toBe('undefined');
    expect(status()).toMatch(/no data/);
  });
});
