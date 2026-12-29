import Link from 'next/link';
import { gitConfig } from '@/lib/shared';
import { AuthorLine } from './AuthorLine';

const linkClass =
  'underline decoration-fd-muted-foreground/50 underline-offset-4 hover:text-fd-foreground hover:decoration-fd-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring';

/** `licences={false}` on a page that already explains the licences itself. */
export function SiteFooter({ licences = true }: { licences?: boolean }) {
  return (
    <footer className="pb-10 pt-6 text-sm text-fd-muted-foreground">
      <AuthorLine />
      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <p className="m-0">
          <span className="font-semibold text-fd-foreground">AIConceptory</span>: from zero to AI engineer. Free, and open source.
        </p>
        <ul className="m-0 flex list-none flex-wrap gap-x-6 gap-y-2 p-0">
          <li>
            <a
              href={`https://github.com/${gitConfig.user}/${gitConfig.repo}`}
              className={linkClass}
              rel="noopener noreferrer"
            >
              Source code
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
        <p className="m-0 mt-4 max-w-[75ch]">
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
