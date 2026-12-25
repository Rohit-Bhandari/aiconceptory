// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ToolReplay } from '@/components/lesson/ToolReplay';
import scenes from '@/lib/data/tool-replay.json';

afterEach(cleanup);

describe('tool replay', () => {
  it('has readable calls, and a tool runs only after a call', () => {
    expect(scenes.map((s) => s.id)).toEqual(['order', 'careless', 'good', 'repair', 'design']);
    for (const { id, steps } of scenes) {
      expect(steps[0].who, id).toBe('user');
      for (const [i, s] of steps.entries()) {
        expect(s.note.length, `${id} ${i}`).toBeGreaterThan(20);
        if (s.text.startsWith('{')) expect(() => JSON.parse(s.text), s.text).not.toThrow();
        if (s.who === 'tool') expect(steps.slice(0, i).some((p) => p.who === 'model' && 'arguments' in JSON.parse(p.text))).toBe(true);
      }
    }
  });
  it('really shows the copied example', () => {
    const { steps } = scenes.find((s) => s.id === 'repair')!;
    expect(steps[0].text).toContain('2 pm');
    expect(steps[2].text).toContain('for example 17:30');
    expect(JSON.parse(steps[3].text).arguments.after).toBe('17:30');
  });
  it('steps forward, back, and restarts with another conversation', () => {
    render(<ToolReplay />);
    const status = () => screen.getByTestId('tool-replay').textContent!;
    const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));
    expect(status()).toContain('Step 1 of 5');
    click('next step');
    expect(screen.getByText(/get_order/)).toBeTruthy();
    click('back');
    expect(screen.queryByText(/get_order/)).toBeNull();
    click('next step');
    click(/careless/);
    expect(status()).toContain('Step 1 of 2');
    click('next step');
    expect(screen.getByRole('button', { name: 'next step' })).toHaveProperty('disabled', true);
  });
});
