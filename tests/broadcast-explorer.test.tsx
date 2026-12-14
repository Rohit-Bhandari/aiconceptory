// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { BroadcastExplorer } from '@/components/lesson/BroadcastExplorer';

afterEach(cleanup);

const result = () => screen.getByRole('status');

describe('BroadcastExplorer', () => {
  it('starts on a working example and states the result shape', () => {
    render(<BroadcastExplorer />);
    expect((screen.getByLabelText('Shape of a') as HTMLInputElement).value).toBe('3, 4');
    expect((screen.getByLabelText('Shape of b') as HTMLInputElement).value).toBe('4');
    expect(result().textContent).toContain('(3,4)');
  });

  it('updates as you type and shows NumPy\'s error for incompatible shapes', () => {
    render(<BroadcastExplorer />);
    fireEvent.change(screen.getByLabelText('Shape of b'), { target: { value: '3' } });
    expect(result().textContent).toContain('operands could not be broadcast together with shapes (3,4) (3,)');
  });

  it('explains every dimension, starting from the right', () => {
    render(<BroadcastExplorer />);
    fireEvent.change(screen.getByLabelText('Shape of a'), { target: { value: '5, 1, 3' } });
    fireEvent.change(screen.getByLabelText('Shape of b'), { target: { value: '4, 3' } });
    const steps = screen.getAllByRole('listitem').map((li) => li.textContent);
    expect(steps[0]).toMatch(/3 and 3 are equal/);
    expect(steps[1]).toMatch(/a has 1, so it is stretched to 4/);
    expect(steps[2]).toMatch(/b has no dimension here/);
    expect(result().textContent).toContain('(5,4,3)');
  });

  it('loads an example when its button is pressed', () => {
    render(<BroadcastExplorer />);
    fireEvent.click(screen.getByRole('button', { name: /\(5,1,3\) and \(1,4,3\)/ }));
    expect(result().textContent).toContain('(5,4,3)');
  });

  it('says how to write a shape when the input is not one', () => {
    render(<BroadcastExplorer />);
    const input = screen.getByLabelText('Shape of a');
    fireEvent.change(input, { target: { value: 'three' } });
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(result().textContent).toMatch(/numbers separated by commas/);
  });
});
