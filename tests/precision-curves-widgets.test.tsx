// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { PrecisionExplorer } from '@/components/lesson/PrecisionExplorer';
import { LossDoctor } from '@/components/lesson/LossDoctor';
import { CASES, DIAGNOSES } from '@/lib/loss-curves';
import { gradientCounts } from '@/lib/precision';

afterEach(cleanup);
const text = (id: string) => screen.getByTestId(id).textContent ?? '';
const status = () => screen.getByRole('status').textContent ?? '';
const pct = (n: number) => `${((100 * n) / 3000).toFixed(1)}%`;

describe('PrecisionExplorer', () => {
  it('float16 without scaling loses gradients; 2^16 saves them; 2^28 overflows', () => {
    render(<PrecisionExplorer />);
    expect(text('zero')).toBe(pct(gradientCounts('fp16', 0).zero));
    expect(status()).toMatch(/round to exactly zero/);
    fireEvent.change(screen.getByLabelText('Loss scale'), { target: { value: '16' } });
    expect(text('zero')).toBe(pct(4));
    expect(status()).toMatch(/GradScaler finds a scale/);
    fireEvent.change(screen.getByLabelText('Loss scale'), { target: { value: '28' } });
    expect(text('overflow')).toBe(pct(gradientCounts('fp16', 28).overflow));
    expect(status()).toMatch(/Scaled too far/);
  });

  it('bfloat16 keeps every gradient and small updates are lost in 16 bits', () => {
    render(<PrecisionExplorer />);
    fireEvent.click(screen.getByLabelText('bfloat16'));
    expect(text('normal')).toBe('100.0%');
    expect(status()).toMatch(/no loss scaling is needed/);
    const rows = screen.getByTestId('update-table').textContent ?? '';
    expect(rows).toMatch(/float321\.0001000kept/);
    expect(rows).toMatch(/bfloat161\.0000000update lost/);
  });
});

describe('LossDoctor', () => {
  it('scores a right and a wrong diagnosis and moves to the next case', () => {
    render(<LossDoctor />);
    expect(text('case')).toBe(`Case 1 of ${CASES.length}`);
    const right = DIAGNOSES.find((d) => d.id === CASES[0].answer)!.label;
    fireEvent.click(screen.getByLabelText(right));
    expect(status()).toMatch(/^Right\./);
    expect(text('score')).toBe('1 of 1 right');
    fireEvent.click(screen.getByRole('button', { name: 'Next case' }));
    expect(text('case')).toBe(`Case 2 of ${CASES.length}`);
    const wrong = DIAGNOSES.find((d) => d.id !== CASES[1].answer)!.label;
    fireEvent.click(screen.getByLabelText(wrong));
    expect(status()).toMatch(/Not quite/);
    expect(text('score')).toBe('1 of 2 right');
  });

  it('marks the NaN case', () => {
    render(<LossDoctor />);
    const i = CASES.findIndex((c) => c.id === 'lr-nan');
    for (let s = 0; s < i; s++) fireEvent.click(screen.getByRole('button', { name: 'Skip this case' }));
    expect(screen.getAllByText('loss is NaN').length).toBeGreaterThan(0);
  });
});
