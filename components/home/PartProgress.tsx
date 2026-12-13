'use client';

import { countDone, useProgress } from '@/lib/progress';

/** "4 of 12 done" in sage, or nothing when the visitor has not finished a lesson in this part. */
export function PartProgress({ ids }: { ids: string[] }) {
  const progress = useProgress();
  const done = countDone(progress, ids);
  if (done === 0) return null;
  const share = Math.round((done / ids.length) * 100);
  return (
    <span className="inline-flex items-center gap-2 text-done">
      <span aria-hidden="true" className="relative h-1 w-16 overflow-hidden rounded-full bg-done/20">
        <span className="absolute inset-y-0 left-0 rounded-full bg-done" style={{ width: `${share}%` }} />
      </span>
      {done} of {ids.length} done
    </span>
  );
}
