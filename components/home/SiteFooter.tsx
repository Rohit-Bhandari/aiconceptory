import Link from 'next/link';
import { author, gitConfig } from '@/lib/shared';

const linkClass =
  'underline decoration-fd-muted-foreground/50 underline-offset-4 hover:text-fd-foreground hover:decoration-fd-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring';

/** `licences={false}` on a page that already explains the licences itself. */
export function SiteFooter({ licences = true }: { licences?: boolean }) {
  return (
    <footer className="border-t border-fd-border py-10 text-sm text-fd-muted-foreground">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <p className="m-0 font-semibold text-fd-foreground">AIConceptory</p>
          <p className="m-0">From zero to AI engineer. Free, and open source.</p>
          <p className="m-0">
            Made by{' '}
            <a href={author.portfolio} className={linkClass} rel="noopener noreferrer author">
              {author.name}
            </a>
          </p>
        </div>
        <ul className="m-0 flex list-none flex-wrap gap-x-6 gap-y-2 p-0">
          <li>
            <a
              href={`https://github.com/${gitConfig.user}/${gitConfig.repo}`}
              className={linkClass}
              rel="noopener noreferrer"
            >
              GitHub
            </a>
          </li>
          <li>
            <Link href="/practice" className={linkClass}>
              Interview practice
            </Link>
          </li>
          <li>
            <Link href="/about" className={linkClass}>
              About
            </Link>
          </li>
        </ul>
      </div>
      {licences ? (
        <p className="m-0 mt-6 max-w-[75ch]">
          Code is under the{' '}
          <a href="https://opensource.org/license/mit" className={linkClass} rel="noopener noreferrer">
            MIT licence
          </a>
          . Lesson text is under{' '}
          <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" className={linkClass} rel="noopener noreferrer">
            CC BY-NC-SA 4.0
          </a>
          . Embedded videos belong to their creators.
        </p>
      ) : null}
    </footer>
  );
}
