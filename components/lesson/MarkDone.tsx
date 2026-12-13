'use client';

import { markDone, markNotDone, useProgress } from '@/lib/progress';

export function MarkDone({ id }: { id: string }) {
  const progress = useProgress();
  const done = Object.prototype.hasOwnProperty.call(progress, id);
  return (
    <button
      type="button"
      aria-pressed={done}
      onClick={() => (done ? markNotDone(id) : markDone(id))}
      className={
        done
          ? 'inline-flex items-center gap-2 rounded-md border border-done bg-done/10 px-4 py-2 text-sm font-medium text-done focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring'
          : 'inline-flex items-center gap-2 rounded-md bg-fd-primary px-4 py-2 text-sm font-medium text-fd-primary-foreground hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring'
      }
    >
      {done ? 'Done' : 'Mark as done'}
    </button>
  );
}
