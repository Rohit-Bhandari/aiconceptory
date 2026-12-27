import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { WhatIsRead } from '@/components/lesson/WhatIsRead';
import { whatIsRead, type Start, type Tool } from '@/lib/whatisread';
import ref from './fixtures/whatisread-ref.json';

describe('which instruction files are read', () => {
  it('matches the rules applied to real folders, for all 256 cases', () => {
    expect(ref).toHaveLength(256);
    for (const [tool, start, flags, first, later] of ref as [Tool, Start, string, string[], string[]][]) {
      const [agents, claude, imports, local, payAgents, payClaude] = [...flags].map((c) => c === '1');
      expect(whatIsRead(tool, start, { agents, claude, imports, local, payAgents, payClaude }), `${tool} ${start} ${flags}`).toEqual({ start: first, later });
    }
  });
  it('shows the three surprises', () => {
    render(<WhatIsRead />);
    const missing = () => screen.getByTestId('missing').textContent;
    const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
    const tick = (name: RegExp) => fireEvent.click(screen.getByRole('checkbox', { name }));
    expect(missing()).toBe('Never loaded: payments/AGENTS.md');
    press('Start in payments/');
    expect(missing()).toBe('Every file is loaded.');
    press('Claude Code');
    press('Start at the top');
    expect(missing()).toBe('Every file is loaded.');
    tick(/only mine/);
    expect(missing()).toBe('Never loaded: AGENTS.md, payments/AGENTS.md');
    tick(/^CLAUDE\.md/);
    tick(/with the line/);
    expect(missing()).toBe('Never loaded: payments/AGENTS.md');
  });
});
