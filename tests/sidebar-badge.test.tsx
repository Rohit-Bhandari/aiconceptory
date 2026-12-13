import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup, act } from '@testing-library/react';
import { SidebarBadge } from '@/components/lesson/SidebarBadge';
import { markDone } from '@/lib/progress';

beforeEach(() => localStorage.clear());
afterEach(cleanup);

describe('SidebarBadge', () => {
  it('mutes planned lessons and shows no markers', () => {
    const { container } = render(
      <SidebarBadge id="a-1" status="planned" hot={false}>Plain topic</SidebarBadge>,
    );
    expect(container.firstElementChild!.className).toContain('text-fd-muted-foreground');
    expect(screen.getByText('Plain topic')).toBeTruthy();
    expect(screen.queryByText(/Often asked in interviews/)).toBeNull();
    expect(screen.queryByText(/Done/)).toBeNull();
  });

  it('does not mute published lessons', () => {
    const { container } = render(
      <SidebarBadge id="a-2" status="published" hot={false}>Live topic</SidebarBadge>,
    );
    expect(container.firstElementChild!.className).not.toContain('text-fd-muted-foreground');
  });

  it('labels hot lessons for interviews', () => {
    render(<SidebarBadge id="a-3" status="planned" hot>Chunking</SidebarBadge>);
    expect(screen.getByText(/Often asked in interviews/)).toBeTruthy();
    expect(screen.getByText('🔥').getAttribute('aria-hidden')).toBe('true');
  });

  it('separates the sr-only text from the title so screen readers pause', () => {
    const { container } = render(<SidebarBadge id="a-5" status="planned" hot>Chunking</SidebarBadge>);
    expect(container.textContent).toBe('Chunking🔥, Often asked in interviews');
  });

  it('shows a Done tick after markDone, without remounting', () => {
    render(<SidebarBadge id="a-4" status="published" hot={false}>Lesson</SidebarBadge>);
    expect(screen.queryByText(/Done/)).toBeNull();
    act(() => markDone('a-4'));
    expect(screen.getByText(/Done/)).toBeTruthy();
    expect(screen.getByText('✓').getAttribute('aria-hidden')).toBe('true');
  });
});
