import { gitConfig } from '@/lib/shared';

export const issueUrl = (title: string, body = '') => `https://github.com/${gitConfig.user}/${gitConfig.repo}/issues/new?${new URLSearchParams({ title, body })}`;

export function ReportMistake({ lesson, url }: { lesson: string; url: string }) {
  return (
    <p className="m-0 mt-4 text-sm text-fd-muted-foreground">
      Something wrong or unclear?{' '}
      <a href={issueUrl(`Lesson ${lesson}: `, `Page: ${url}\n\nWhat’s wrong or unclear:\n`)} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-fd-foreground focus-visible:outline-2 focus-visible:outline-fd-ring">Report a mistake</a>{' '}
      on GitHub (needs a free account).
    </p>
  );
}
