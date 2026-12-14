// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { GradientStepper } from '@/components/lesson/GradientStepper';

afterEach(cleanup);

const grad = (name: string) => screen.getByTestId(`grad-${name}`).textContent;
const status = () => screen.getByRole('status').textContent ?? '';

describe('GradientStepper', () => {
  it('shows the forward values and hides every gradient at first', () => {
    render(<GradientStepper />);
    expect(screen.getByTestId('value-L').textContent).toBe('4');
    expect(grad('w')).toBe('?');
    expect(status()).toMatch(/Press Backward step/);
  });

  it('reveals gradients one step at a time, from the loss back to the inputs', () => {
    render(<GradientStepper />);
    const step = screen.getByRole('button', { name: 'Backward step' });
    fireEvent.click(step);
    expect(grad('L')).toBe('1');
    expect(grad('r')).toBe('?');
    fireEvent.click(step);
    expect(grad('r')).toBe('4');
    expect(status()).toMatch(/dL\/dr = 2r/);
    fireEvent.click(step);
    fireEvent.click(step);
    fireEvent.click(step);
    expect(grad('w')).toBe('8');
    expect(grad('x')).toBe('12');
    expect((step as HTMLButtonElement).disabled).toBe(true);
    expect(status()).toMatch(/w\.grad/);
  });

  it('starts again when an input changes', () => {
    render(<GradientStepper />);
    fireEvent.click(screen.getByRole('button', { name: 'Show all' }));
    expect(grad('w')).toBe('8');
    fireEvent.change(screen.getByLabelText('w'), { target: { value: '2' } });
    expect(screen.getByTestId('value-L').textContent).toBe('0');
    expect(grad('w')).toBe('?');
  });
});
