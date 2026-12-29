import Link from 'next/link';
import { curriculum } from '@/scripts/curriculum';
import { START_HERE_URL, allLessonIds, pageTitles } from '@/lib/course-index';
import { LossLandscape } from '@/components/home/LossLandscape';
import { CourseRoute } from '@/components/home/CourseRoute';
import { LessonPreview } from '@/components/home/LessonPreview';
import { ContinueCard } from '@/components/home/ContinueCard';
import { Faq } from '@/components/home/Faq';
import { SiteFooter } from '@/components/home/SiteFooter';

const moduleCount = curriculum.reduce((n, t) => n + t.modules.length, 0);

const TEMPLATE_PARTS = [
  'A header line: lesson number, reading time, level, and a flame if interviewers like to ask about it',
  'The explanation, in plain words first and maths second',
  'A short video that loads only when you click it',
  'A diagram',
  'Code you can run, with an Open in Colab button',
  'Common mistakes',
  'Interview questions, answer hidden until you ask for it',
  'Mark as done, and the next lesson',
];

function Wordmark() {
  return (
    <p className="m-0 flex items-center gap-2 text-lg font-semibold tracking-tight">
      <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
        <path d="M2 5c3 0 5 14 10 14s7-14 10-14" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="12" cy="19" r="2.5" fill="currentColor" />
      </svg>
      AIConceptory
    </p>
  );
}

export default function HomePage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
      <section className="grid gap-12 pb-20 pt-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-14 lg:pt-20">
        <div>
          <Wordmark />
          <h1 className="m-0 mt-8 text-[clamp(2.5rem,7.5vw,5.25rem)] font-semibold leading-[0.95] tracking-[-0.035em]">
            <span className="text-fd-muted-foreground">From zero</span>{' '}
            <br />
            to AI engineer.
          </h1>
          <p className="m-0 mt-6 max-w-[38ch] text-lg leading-relaxed text-fd-foreground/85">
            A structured journey to understand, build and master artificial intelligence.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
            <Link
              href={START_HERE_URL}
              className="inline-flex items-center rounded-md bg-fd-primary px-5 py-2.5 text-base font-semibold text-fd-primary-foreground hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring"
            >
              Start learning
            </Link>
            <Link
              href="/map"
              className="rounded-sm font-medium underline decoration-fd-muted-foreground/60 underline-offset-4 hover:decoration-fd-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-fd-ring"
            >
              See the course map
            </Link>
          </div>
          {/* Fixed height for the two-line continue note, so its arrival after hydration moves nothing. */}
          <div className="mt-8 h-[2.875rem] max-w-[46ch]">
            <ContinueCard titles={pageTitles()} lessonIds={allLessonIds} />
          </div>
        </div>
        <LossLandscape />
      </section>

      <section aria-labelledby="route-heading" className="grid gap-10 border-t border-fd-border py-20 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-14">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <h2 id="route-heading" className="m-0 text-3xl font-semibold tracking-tight">
            The route
          </h2>
          <p className="m-0 mt-4 max-w-[42ch] leading-relaxed text-fd-foreground/85">
            Eight parts, in the order to take them, each building on the ones before. Interview Prep sits alongside
            and draws on all of them.
          </p>
          <p className="m-0 mt-4 max-w-[42ch] text-sm leading-relaxed text-fd-muted-foreground">
            {moduleCount} modules and {allLessonIds.length} lessons in all. Preparing for an interview? All the questions are on{' '}
            <Link href="/practice" className="underline underline-offset-4">
              one page
            </Link>
            .
          </p>
        </div>
        <CourseRoute />
      </section>

      <section aria-labelledby="lesson-heading" className="grid gap-10 border-t border-fd-border py-20 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
        <div className="min-w-0">
          <h2 id="lesson-heading" className="m-0 text-3xl font-semibold tracking-tight">
            What a lesson looks like
          </h2>
          <p className="m-0 mt-4 max-w-[48ch] leading-relaxed text-fd-foreground/85">
            Every lesson has the same parts in the same order, so you always know where to look.
          </p>
          <ul className="m-0 mt-6 max-w-[48ch] list-none space-y-2.5 p-0">
            {TEMPLATE_PARTS.map((part) => (
              <li key={part} className="flex gap-3 leading-snug">
                <span aria-hidden="true" className="mt-[0.6em] h-px w-3 shrink-0 bg-fd-foreground/60" />
                {part}
              </li>
            ))}
          </ul>
        </div>
        <div className="min-w-0 max-w-xl lg:justify-self-end">
          <LessonPreview />
        </div>
      </section>

      <section aria-labelledby="faq-heading" className="grid gap-10 border-t border-fd-border py-20 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-14">
        <h2 id="faq-heading" className="m-0 text-3xl font-semibold tracking-tight">
          Questions
        </h2>
        <Faq />
      </section>

      <SiteFooter />
    </div>
  );
}
