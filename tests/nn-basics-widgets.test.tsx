// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { XorExplorer } from '@/components/lesson/XorExplorer';
import { BackpropStepper } from '@/components/lesson/BackpropStepper';
import { InitExplorer } from '@/components/lesson/InitExplorer';

afterEach(cleanup);
const text = (id: string) => screen.getByTestId(id).textContent ?? '';
const status = () => screen.getByRole('status').textContent ?? '';
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

describe('XorExplorer', () => {
  it('a 3-unit tanh network solves XOR', () => {
    render(<XorExplorer />);
    click('Train 100 steps');
    expect(text('count')).toBe('100');
    expect(text('loss')).toBe('0.101');
    click('Train 1,000 steps');
    expect(text('acc')).toBe('100.0%');
    expect(status()).toMatch(/Solved/);
  });

  it('a linear hidden layer stays at chance', () => {
    render(<XorExplorer />);
    fireEvent.click(screen.getByLabelText('linear'));
    click('Train 1,000 steps');
    expect(text('acc')).toBe('50.0%');
    expect(status()).toMatch(/still one straight line/);
  });

  it('two tanh units get stuck from this start', () => {
    render(<XorExplorer />);
    fireEvent.click(screen.getByLabelText('2'));
    click('Train 1,000 steps');
    expect(text('acc')).toBe('62.5%');
    expect(status()).toMatch(/Try 3 units/);
  });

  it('the perceptron never settles', () => {
    render(<XorExplorer />);
    fireEvent.click(screen.getByLabelText('Single perceptron'));
    click('20 epochs');
    expect(text('count')).toBe('20');
    expect(text('acc')).toBe('62.5%');
    expect(text('mistakes')).toBe('6, 5, 6, 4, 3, 5, 6, 4, 7, 5, 4, 2, 4, 3, 5, 6, 4, 7, 5, 4');
    expect(status()).toMatch(/never settles/);
  });

  it('shows the forward pass for a chosen point', () => {
    render(<XorExplorer />);
    fireEvent.change(screen.getByLabelText('Point'), { target: { value: '0' } });
    expect(screen.getByTestId('forward').querySelectorAll('tbody tr')).toHaveLength(3);
    expect(Number(text('p'))).toBeGreaterThan(0);
  });
});

describe('BackpropStepper', () => {
  it("steps through Karpathy's neuron and matches the numerical check", () => {
    render(<BackpropStepper />);
    expect(status()).toMatch(/o\.grad = 1/);
    click('Backward one node');
    expect(status()).toMatch(/tanh\(n\)\. Local derivative 1 − o² = 0\.5\b/);
    click('Run the whole backward pass');
    expect(text('grad-x1')).toBe('-1.5');
    expect(text('grad-w1')).toBe('1');
    expect(text('grad-w2')).toBe('0');
    expect(status()).toMatch(/match the numerical check/);
  });

  it('overwriting instead of adding gives a wrong gradient for a value used twice', () => {
    render(<BackpropStepper />);
    fireEvent.click(screen.getByLabelText(/Value used twice/));
    click('Run the whole backward pass');
    expect(text('grad-a')).toBe('-3');
    fireEvent.click(screen.getByLabelText('Add up gradients (+=)'));
    click('Run the whole backward pass');
    expect(['3', '-6']).toContain(text('grad-a'));
    expect(status()).toMatch(/Done, but wrong/);
  });
});

describe('InitExplorer', () => {
  it('standard-normal weights saturate tanh', () => {
    render(<InitExplorer />);
    expect(status()).toMatch(/Saturated: 79%/);
  });

  it('tiny weights vanish and He weights keep ReLU healthy', () => {
    render(<InitExplorer />);
    fireEvent.click(screen.getByLabelText(/Tiny/));
    expect(status()).toMatch(/Vanishing/);
    fireEvent.click(screen.getByLabelText(/He \/ Kaiming/));
    fireEvent.click(screen.getByLabelText('ReLU'));
    expect(text('act-std')).toBe('0.711');
    expect(status()).toMatch(/Healthy/);
    fireEvent.click(screen.getByLabelText(/Xavier/));
    expect(status()).toMatch(/Shrinking.*He initialisation/);
  });

  it('sigmoid loses its gradient', () => {
    render(<InitExplorer />);
    fireEvent.click(screen.getByLabelText(/Xavier/));
    fireEvent.click(screen.getByLabelText('sigmoid'));
    expect(status()).toMatch(/gradient fades/);
  });
});
