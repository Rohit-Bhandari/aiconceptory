'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { countDone, getLastVisited, useProgress } from '@/lib/progress';

type Props = {
  /** Page URL to a short label, e.g. "1.7 Optimisation and gradient descent". */
  titles: Record<string, string>;
  lessonIds: string[];
};

/**
 * Two short lines under the hero buttons, rendered only in the browser and only when the visitor
 * last opened a page we know. The page reserves the space, so its arrival moves nothing.
 */
export function ContinueCard({ titles, lessonIds }: Props) {
  const [url, setUrl] = useState<string | null>(null);
  const progress = useProgress();

  useEffect(() => {
    setUrl(getLastVisited());
  }, []);

  // An unknown URL (a renamed or removed lesson) could 404, so show nothing rather than link to it.
  const label = url ? titles[url] : undefined;
  if (!url || !label) return null;
  const done = countDone(progress, lessonIds);

  return (
    <div className="text-sm leading-5">
      <p className="m-0 overflow-hidden text-ellipsis whitespace-nowrap text-fd-muted-foreground">
        Continue where you left off
        {done > 0 ? (
          <span className="text-done">
            {' '}
            · {done} of {lessonIds.length} lessons done
          </span>
        ) : null}
      </p>
      <Link
        href={url}
        className="mt-0.5 block truncate rounded-sm text-base font-medium leading-6 underline decoration-fd-muted-foreground/60 underline-offset-4 hover:decoration-fd-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring"
      >
        {label}
      </Link>
    </div>
  );
}
