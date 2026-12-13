'use client';

import { useState } from 'react';

type Props = {
  id: string;
  title: string;
  start?: number;
  end?: number;
  credit?: string;
};

export function VideoEmbed({ id, title, start, end, credit }: Props) {
  const [playing, setPlaying] = useState(false);
  const pageUrl = `https://www.youtube.com/watch?v=${id}${start ? `&t=${start}s` : ''}`;
  const params = new URLSearchParams({ autoplay: '1' });
  if (start) params.set('start', String(start));
  if (end) params.set('end', String(end));
  const embedUrl = `https://www.youtube-nocookie.com/embed/${id}?${params.toString()}`;

  return (
    <figure className="not-prose my-6 max-w-3xl">
      <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-fd-border bg-fd-muted">
        {playing ? (
          <iframe
            src={embedUrl}
            title={title}
            className="absolute inset-0 h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
              alt=""
              loading="lazy"
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <button
              type="button"
              onClick={() => setPlaying(true)}
              aria-label={`Play video: ${title}`}
              className="absolute inset-0 flex items-center justify-center bg-black/20 transition-colors hover:bg-black/30 focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-fd-ring"
            >
              <span className="flex size-14 items-center justify-center rounded-full bg-fd-background text-fd-foreground shadow-md">
                <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="currentColor">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
            </button>
          </>
        )}
      </div>
      <figcaption className="mt-2 text-sm text-fd-muted-foreground">
        <a
          href={pageUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2 hover:text-fd-foreground focus-visible:outline-2 focus-visible:outline-fd-ring"
        >
          Watch on YouTube
        </a>
        {credit ? <span> · Video by {credit}</span> : null}
      </figcaption>
    </figure>
  );
}
