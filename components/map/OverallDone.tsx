'use client';

import { countDone, useProgress } from '@/lib/progress';

/** "N done" for the whole course; 0 until the browser's saved progress is read. */
export function OverallDone({ ids }: { ids: string[] }) {
  return <>{countDone(useProgress(), ids)}</>;
}
