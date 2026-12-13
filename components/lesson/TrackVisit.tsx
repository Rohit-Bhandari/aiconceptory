'use client';

import { useEffect } from 'react';
import { setLastVisited } from '@/lib/progress';

export function TrackVisit({ url }: { url: string }) {
  useEffect(() => {
    setLastVisited(url);
  }, [url]);
  return null;
}
