'use client';

import { countDone, useProgress, type ProgressRecord } from '@/lib/progress';

const SIZE = 28;
const STROKE = 3;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/** A small sage ring showing how many of a module's lessons are done. Fixed size, so filling it moves nothing. */
export function ModuleProgressView({
  progress,
  ids,
}: {
  progress: Record<string, ProgressRecord>;
  ids: string[];
}) {
  const done = countDone(progress, ids);
  const share = ids.length === 0 ? 0 : done / ids.length;
  return (
    <svg
      role="img"
      aria-label={`${done} of ${ids.length} lessons done`}
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      width={SIZE}
      height={SIZE}
      className="shrink-0 -rotate-90 text-done"
    >
      <circle cx={SIZE / 2} cy={SIZE / 2} r={RADIUS} fill="none" stroke="currentColor" strokeOpacity={0.2} strokeWidth={STROKE} />
      <circle
        cx={SIZE / 2}
        cy={SIZE / 2}
        r={RADIUS}
        fill="none"
        stroke="currentColor"
        strokeWidth={STROKE}
        strokeLinecap="round"
        strokeDasharray={CIRCUMFERENCE}
        strokeDashoffset={CIRCUMFERENCE * (1 - share)}
        opacity={done === 0 ? 0 : 1}
      />
    </svg>
  );
}

/** Reads saved progress in the browser. On the server it is always empty, so the ring starts at 0. */
export function ModuleProgress({ ids }: { ids: string[] }) {
  return <ModuleProgressView progress={useProgress()} ids={ids} />;
}
