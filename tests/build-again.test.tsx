import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BuildAgain } from '@/components/lesson/BuildAgain';
import { build, seconds, type Change, type Order } from '@/lib/buildagain';
import ref from './fixtures/buildagain-ref.json';

describe('build again', () => {
  it('needs as long as the little cache in Python', () => {
    for (const [key, want] of Object.entries(ref)) {
      const [order, change, ignore] = key.split('/');
      expect(seconds(build(order as Order, change as Change, ignore === 'True')), key).toBe(want);
    }
  });
  it('installs everything again until the order is right', () => {
    render(<BuildAgain />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('61 seconds');
    fireEvent.click(screen.getByLabelText('What rarely changes comes first'));
    expect(verdict()).toContain('2 seconds');
    fireEvent.click(screen.getByLabelText('A new package'));
    expect(verdict()).toContain('justified');
    fireEvent.click(screen.getByLabelText('A sentence in the README'));
    expect(verdict()).toContain('does not even notice');
  });
});
