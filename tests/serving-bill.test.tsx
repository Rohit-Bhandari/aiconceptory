import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ServingBill } from '@/components/lesson/ServingBill';
import { dollars, problem, WAYS, type Job } from '@/lib/servingbill';
import ref from './fixtures/servingbill-ref.json';

const JOBS: Job[] = [
  { perDay: 300, seconds: 1, megabytes: 1, wait: 'now' },
  { perDay: 2_000_000, seconds: 0.1, megabytes: 1, wait: 'now' },
  { perDay: 2_000_000, seconds: 0.1, megabytes: 1, wait: 'morning' },
  { perDay: 200, seconds: 60, megabytes: 30, wait: 'minutes' },
];

describe('serving bill', () => {
  it('agrees with the reference in Python', () => {
    JOBS.forEach((job, i) => {
      for (const w of WAYS) {
        const want = ref[i][w];
        if (want === null) expect(problem(w, job)).not.toBeNull();
        else {
          expect(problem(w, job)).toBeNull();
          expect(dollars(w, job)).toBeCloseTo(want, 4);
        }
      }
    });
  });
  it('finds a different winner for each job', () => {
    render(<ServingBill />);
    const verdict = () => screen.getByTestId('verdict').textContent;
    expect(verdict()).toContain('Serverless.');
    for (const [label, winner] of [[/The shop/, 'Real-time.'], [/At night/, 'Batch.'], [/Photos/, 'Asynchronous.']] as const) {
      fireEvent.click(screen.getByLabelText(label));
      expect(verdict()).toContain(winner);
    }
  });
});
