import type { Metadata } from 'next';
import Link from 'next/link';
import { curriculum } from '@/scripts/curriculum';
import { allLessonIds, firstPageUrl, lessonUrl } from '@/lib/course-index';
import { source } from '@/lib/source';
import { ModuleProgress } from '@/components/map/ModuleProgress';
import { OverallDone } from '@/components/map/OverallDone';
import { SiteFooter } from '@/components/home/SiteFooter';

export const metadata: Metadata = {
  title: 'Course map',
  description: 'Every part, module and lesson in GyanStack, with how much is written and how much you have finished.',
};

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

export default function MapPage() {
  const published = new Set(
    source
      .getPages()
      .filter((p) => p.data.status === 'published')
      .map((p) => p.data.id),
  );
  const writtenIn = (ids: string[]) => ids.filter((id) => published.has(id)).length;

  return (
    <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
      <header className="pb-12 pt-12 lg:pt-16">
        <h1 className="m-0 text-4xl font-semibold tracking-tight sm:text-5xl">Course map</h1>
        <p className="m-0 mt-4 max-w-[60ch] text-lg leading-relaxed text-fd-foreground/85">
          {allLessonIds.length} lessons, {writtenIn(allLessonIds)} written so far, <OverallDone ids={allLessonIds} />{' '}
          done by you. Lessons not written yet are greyed out in the sidebar, and you can still open them to see what
          they will cover.
        </p>
      </header>

      <div className="border-t border-fd-border">
        {curriculum.map((tab, i) => {
          const part = tab.slug === 'interview-prep' ? null : i + 1;
          return (
            <section
              key={tab.slug}
              aria-labelledby={`tab-${tab.slug}`}
              className="grid gap-6 border-b border-fd-border py-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-14"
            >
              <div>
                <h2 id={`tab-${tab.slug}`} className="m-0 text-2xl font-semibold tracking-tight">
                  {part !== null ? (
                    <span className="mr-2 tabular-nums text-fd-muted-foreground">Part {part}</span>
                  ) : null}
                  <Link
                    href={firstPageUrl(tab)}
                    className="rounded-sm decoration-fd-muted-foreground/60 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-fd-ring"
                  >
                    {tab.title}
                  </Link>
                </h2>
                <p className="m-0 mt-2 max-w-[42ch] text-sm leading-relaxed text-fd-muted-foreground">
                  {part === null ? 'Alongside any part. ' : ''}
                  {plural(tab.modules.length, 'module')}
                </p>
              </div>
              <ul className="m-0 list-none divide-y divide-fd-border p-0">
                {tab.modules.map((mod) => {
                  const ids = mod.lessons.map((l) => l.id);
                  const hot = mod.lessons.some((l) => l.hot);
                  return (
                    <li key={mod.slug} className="flex items-center justify-between gap-4 py-3 first:pt-0">
                      <div className="min-w-0">
                        <Link
                          href={lessonUrl(tab, mod.slug, mod.lessons[0].slug)}
                          className="rounded-sm font-medium decoration-fd-muted-foreground/60 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-fd-ring"
                        >
                          <span className="tabular-nums">{mod.number}.</span> {mod.title}
                        </Link>
                        {hot ? (
                          <span className="ml-2 text-sm">
                            <span aria-hidden="true">🔥</span>
                            <span className="sr-only">Has interview-hot lessons</span>
                          </span>
                        ) : null}
                        <p className="m-0 mt-0.5 text-sm text-fd-muted-foreground">
                          {plural(ids.length, 'lesson')} · {writtenIn(ids)} of {ids.length} written
                        </p>
                      </div>
                      <ModuleProgress ids={ids} />
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>

      <SiteFooter />
    </div>
  );
}
