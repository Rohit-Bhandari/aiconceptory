'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { countDone, getLastVisited, useProgress } from '@/lib/progress';

type Props = {
  /** Page URL to a short label, e.g. "1.7 Optimisation and gradient descent". */
  titles: Record<string, string>;
  lessonIds: string[];
};

/** Rendered only in the browser, and only for a visitor who has opened a lesson before. */
export function ContinueCard({ titles, lessonIds }: Props) {
  const [url, setUrl] = useState<string | null>(null);
  const progress = useProgress();

  useEffect(() => {
    setUrl(getLastVisited());
  }, []);

  if (!url) return null;
  const label = titles[url] ?? 'your last lesson';
  const done = countDone(progress, lessonIds);

  return (
    <section aria-labelledby="continue-heading" className="border-t border-fd-border py-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 id="continue-heading" className="m-0 text-xl font-semibold tracking-tight">
            Continue where you left off
          </h2>
          {done > 0 ? (
            <p className="m-0 mt-1 text-done">
              {done} of {lessonIds.length} lessons done
            </p>
          ) : (
            <p className="m-0 mt-1 text-fd-muted-foreground">Your last lesson is one click away.</p>
          )}
        </div>
        <Link
          href={url}
          className="inline-flex shrink-0 items-center self-start rounded-md border border-fd-foreground/80 px-4 py-2 font-medium hover:bg-fd-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring sm:self-auto"
        >
          {label}
        </Link>
      </div>
    </section>
  );
}
