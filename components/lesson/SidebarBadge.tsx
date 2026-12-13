'use client';

import type { ReactNode } from 'react';
import { useProgress } from '@/lib/progress';

export function SidebarBadge({
  id,
  status,
  hot,
  children,
}: {
  id: string;
  status: 'planned' | 'published';
  hot: boolean;
  children: ReactNode;
}) {
  const progress = useProgress();
  const done = Object.prototype.hasOwnProperty.call(progress, id);
  return (
    <span className={status === 'planned' ? 'text-fd-muted-foreground' : undefined}>
      {children}
      {hot && (
        <span className="ms-1 text-[0.7em]">
          <span aria-hidden="true">🔥</span>
          <span className="sr-only">, Often asked in interviews</span>
        </span>
      )}
      {done && (
        <span className="ms-1 text-[0.8em] text-done">
          <span aria-hidden="true">✓</span>
          <span className="sr-only">, Done</span>
        </span>
      )}
    </span>
  );
}
