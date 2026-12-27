import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { WhatTheModelReads } from '@/components/lesson/WhatTheModelReads';
import { seen, type Style } from '@/lib/whatthemodelreads';
import ref from './fixtures/whatthemodelreads-ref.json';

describe('what the model reads when a tool fails', () => {
  it('matches the real library, word by word', () => {
    expect(ref).toHaveLength(12);
    for (const [style, args, isError, text, log] of ref as [Style, { game_id: string; days?: number }, boolean | null, string, string][]) {
      const what = args.game_id === 'g99' ? 'unknown' : args.days ? 'days' : 'fine';
      expect(seen(style, what), `${style} ${what}`).toEqual({ isError, text, log });
    }
  });
  it('shows that a returned text counts as a success', () => {
    render(<WhatTheModelReads />);
    expect(screen.getByTestId('flag').textContent).toContain('it worked');
    fireEvent.click(screen.getByRole('button', { name: 'raise ToolError' }));
    expect(screen.getByTestId('flag').textContent).toBe('yes');
    expect(screen.getByTestId('text').textContent).toContain('Use find_games');
  });
});
