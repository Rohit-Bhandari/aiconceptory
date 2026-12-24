// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MODELS, operations, ratio, TokensPerParameter } from '@/components/lesson/TokensPerParameter';

afterEach(cleanup);
const get = (name: string) => MODELS.find((m) => m.name === name)!;

describe('TokensPerParameter', () => {
  it('agrees with published figures', () => {
    expect(ratio(get('Chinchilla'))).toBe(20);
    expect(operations(get('Llama 3 405B')) / 3.8e25).toBeCloseTo(1, 1); // the Llama 3 paper gives 3.8e25
    expect(operations(get('Llama 3 8B')) / operations(get('Chinchilla'))).toBeLessThan(1.3);
    expect(get('Chinchilla').params / get('Llama 3 8B').params).toBeCloseTo(8.75);
  });
  it('shows the picked model', () => {
    render(<TokensPerParameter />);
    expect(screen.getByTestId('model').textContent).toContain('5.9 × 1023');
    const b = screen.getByRole('button', { name: /GPT-3/ });
    fireEvent.click(b);
    expect(b.getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByTestId('model').textContent).toContain('175 billion parameters, 300 billion tokens');
  });
});
