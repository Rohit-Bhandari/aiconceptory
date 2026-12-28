import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { WhatActAsks } from '@/components/lesson/WhatActAsks';
import { whatActAsks, type Origin, type System } from '@/lib/whatactasks';
import ref from './fixtures/whatactasks-ref.json';

describe('what the act asks', () => {
  it('agrees with the reference in Python', () => {
    expect(ref).toHaveLength(20);
    for (const { system, origin, twist, ...result } of ref) {
      expect(whatActAsks(system as System, origin as Origin, twist)).toEqual(result);
    }
  });
  it('shows how a new purpose changes the role', () => {
    render(<WhatActAsks />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('Be open about it. You are deployer.');
    fireEvent.click(screen.getByLabelText(/rank applicants/));
    expect(verdict()).toContain('High risk. You are provider and deployer. Applies from 2 December 2027');
    fireEvent.click(screen.getByLabelText(/mood of the staff/));
    fireEvent.click(screen.getByLabelText(/have agreed/));
    expect(verdict()).toContain('Forbidden');
    fireEvent.click(screen.getByLabelText(/Sorts applications/));
    expect(verdict()).toContain('High risk. You are deployer.');
    fireEvent.click(screen.getByLabelText(/only copies/));
    expect(verdict()).toContain('Write down why');
  });
});
