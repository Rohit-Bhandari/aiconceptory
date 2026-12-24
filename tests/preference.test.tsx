// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { DpoSteps } from '@/components/lesson/DpoSteps';
import { GrpoGroup } from '@/components/lesson/GrpoGroup';
import { dpoLoss, groupAdvantages } from '@/lib/preference';
import dpo from '@/lib/data/dpo-steps.json';
import grpo from '@/lib/data/grpo-stages.json';
import ref from './fixtures/preference-ref.json';

// References: the loss PyTorch reported during training, PyTorch's logsigmoid and its sample standard deviation.
afterEach(cleanup);

describe('formulas match PyTorch', () => {
  it('DPO loss, also for extreme margins', () => {
    for (const r of ref.dpo) expect(dpoLoss(r.chosen, r.rejected, r.beta)).toBeCloseTo(r.loss, 5);
    expect(dpoLoss(0, 0)).toBeCloseTo(Math.log(2), 10);
    expect(dpoLoss(-1e5, 1e5)).toBeCloseTo(2e4, 5);
  });
  it('the shown loss follows from the stored log probabilities', () => {
    for (const r of [...dpo.plain, ...dpo.anchored]) {
      const loss = r.chosen.reduce((s, c, i) => s + dpoLoss(c, r.rejected[i]), 0) / r.chosen.length;
      expect(loss).toBeCloseTo(r.loss, 2);
    }
  });
  it('group advantages', () => {
    for (const r of ref.grpo) groupAdvantages(r.rewards).forEach((a, i) => expect(a).toBeCloseTo(r.advantages[i], 4));
  });
  it('the stored steps and solutions of the puzzles are right', () => {
    for (const { question, steps, solution } of grpo.puzzles) {
      let v = Number(question[0]);
      const seen = [...question.slice(1).matchAll(/([+*])(\d)/g)].map(([, op, n]) => (v = (op === '+' ? v + Number(n) : v * Number(n)) % 10));
      expect(seen.join('')).toBe(steps);
      expect(String(v)).toBe(solution);
    }
  });
});

describe('DpoSteps', () => {
  const text = () => screen.getByTestId('dpo-steps').textContent!;
  it('shows a falling loss and a broken answer, and a sane one with the anchor', () => {
    render(<DpoSteps />);
    expect(text()).toContain('DPO loss 0.69');
    fireEvent.click(screen.getByRole('button', { name: '25' }));
    expect(text()).toContain('DPO loss 0.10');
    expect(screen.getByText('digits')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /good answers/ }));
    expect(screen.queryByText('digits')).toBeNull();
    expect(text()).toContain('17.2 words');
  });
});

describe('GrpoGroup', () => {
  const text = () => screen.getByTestId('grpo-group').textContent!;
  it('grades the group and explains when nothing can be learned', () => {
    render(<GrpoGroup />);
    expect(text()).toContain('2 of 8 right. Right answers are pushed up');
    fireEvent.click(screen.getByRole('button', { name: '9+4×7+9×3×9×7' }));
    expect(text()).toContain('0 of 8 right. All are equally wrong');
    fireEvent.click(screen.getByRole('button', { name: '5' }));
    expect(text()).toContain('pushed up');
    expect(text()).toContain('50% right');
    const signs = [...document.querySelectorAll('li[data-reward]')].map((li) => [li.getAttribute('data-reward'), /▲/.test(li.textContent!)]);
    for (const [reward, up] of signs) expect(up).toBe(reward === '1');
    fireEvent.click(screen.getByRole('button', { name: '80' }));
    expect(text()).toMatch(/9[0-9]% right/);
  });
});
