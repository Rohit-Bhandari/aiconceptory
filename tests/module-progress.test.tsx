import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { ModuleProgress, ModuleProgressView } from '@/components/map/ModuleProgress';
import { markDone } from '@/lib/progress';

beforeEach(() => localStorage.clear());
afterEach(cleanup);

describe('ModuleProgressView', () => {
  it('labels the ring with the done count', () => {
    const rec = (id: string) => ({ lesson_id: id, status: 'done' as const, completed_at: 'x', quiz_score: null });
    render(<ModuleProgressView progress={{ a: rec('a'), b: rec('b') }} ids={['a', 'b', 'c', 'd', 'e', 'f', 'g']} />);
    expect(screen.getByRole('img', { name: '2 of 7 lessons done' })).toBeTruthy();
  });

  it('ignores ids that are not in the module', () => {
    const rec = { lesson_id: 'zzz', status: 'done' as const, completed_at: 'x', quiz_score: null };
    render(<ModuleProgressView progress={{ zzz: rec }} ids={['a', 'b']} />);
    expect(screen.getByRole('img', { name: '0 of 2 lessons done' })).toBeTruthy();
  });
});

describe('ModuleProgress', () => {
  it('renders 0 on the server even when progress is saved', () => {
    markDone('a');
    const html = renderToString(<ModuleProgress ids={['a', 'b']} />);
    expect(html).toContain('0 of 2 lessons done');
  });

  it('fills from saved progress on the client', async () => {
    markDone('a');
    render(<ModuleProgress ids={['a', 'b']} />);
    expect(await screen.findByRole('img', { name: '1 of 2 lessons done' })).toBeTruthy();
  });
});
