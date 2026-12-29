import type { ReactNode } from 'react';
import { author } from '@/lib/shared';

const PLACES = [
  { name: 'LinkedIn', href: author.linkedin, d: 'M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.36V9h3.41v1.56h.05c.47-.9 1.63-1.85 3.36-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13Zm1.78 13.02H3.56V9h3.56v11.45ZM22.22 0H1.77C.8 0 0 .77 0 1.73v20.54C0 23.23.8 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z' },
  { name: 'GitHub', href: author.github, d: 'M12 .3a12 12 0 0 0-3.8 23.38c.6.12.83-.26.83-.57L9 21.07c-3.34.72-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.08-.74.09-.73.09-.73 1.2.09 1.83 1.24 1.83 1.24 1.08 1.83 2.81 1.3 3.5 1 .1-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.14-.3-.54-1.52.1-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6.02 0c2.28-1.55 3.29-1.23 3.29-1.23.64 1.66.24 2.88.12 3.18a4.65 4.65 0 0 1 1.23 3.22c0 4.61-2.8 5.63-5.48 5.92.42.36.81 1.1.81 2.22l-.01 3.29c0 .31.2.69.82.57A12 12 0 0 0 12 .3Z' },
  { name: 'Portfolio', href: author.portfolio, d: '' },
];

/**
 * Who made it, under a line that dips like the logo: a ball at rest at the bottom of a loss curve.
 * Pointing at the name lets the ball roll in again.
 */
export function AuthorLine({ children }: { children?: ReactNode }) {
  return (
    <div className="author-line not-prose text-sm text-fd-muted-foreground">
      <div aria-hidden="true" className="flex items-start">
        <svg viewBox="0 0 132 30" className="block h-[30px] w-[132px] shrink-0 overflow-visible">
          <path d="M0 .5C28 .5 36 26 66 26S104 .5 132 .5" fill="none" strokeWidth="1" className="stroke-fd-muted-foreground/45" />
          <circle r="4.5" className="author-ball fill-fd-primary" />
        </svg>
        <span className="h-px flex-1 bg-fd-muted-foreground/45" />
      </div>
      <div className="mt-3 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="m-0">
            Made by{' '}
            <a
              href={author.portfolio}
              rel="noopener noreferrer author"
              className="author-name rounded-sm font-semibold text-fd-foreground underline decoration-transparent underline-offset-4 hover:decoration-fd-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring"
            >
              {author.name}
            </a>
          </p>
          <p className="m-0 mt-0.5">{author.role}</p>
        </div>
        <ul className="m-0 -ml-2.5 flex list-none items-center gap-1 p-0 sm:ml-0 sm:-mr-2.5">
          {PLACES.map(({ name, href, d }) => (
            <li key={name}>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer me"
                aria-label={`${author.name} on ${name === 'Portfolio' ? 'the web: portfolio' : name}`}
                title={name}
                className="flex size-10 items-center justify-center rounded-md hover:text-fd-primary focus-visible:outline-2 focus-visible:outline-fd-ring"
              >
                <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
                  {d ? <path d={d} /> : (
                    <g fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10.5" />
                      <ellipse cx="12" cy="12" rx="4.5" ry="10.5" />
                      <path d="M1.5 12h21" />
                    </g>
                  )}
                </svg>
              </a>
            </li>
          ))}
        </ul>
      </div>
      {children}
    </div>
  );
}
