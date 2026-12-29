import { issueUrl } from '@/components/lesson/ReportMistake';
import type { Metadata } from 'next';
import Link from 'next/link';
import { curriculum } from '@/scripts/curriculum';
import { allLessonIds } from '@/lib/course-index';
import { gitConfig } from '@/lib/shared';
import { practiceIndex } from '@/lib/qa-data';
import { SiteFooter } from '@/components/home/SiteFooter';

export const metadata: Metadata = {
  alternates: { canonical: '/about' },
  title: 'About',
  description: 'What AIConceptory is, who it is for, how its interview questions are researched, and who made it.',
};

const moduleCount = curriculum.reduce((n, t) => n + t.modules.length, 0);

const linkClass =
  'underline decoration-fd-muted-foreground/60 underline-offset-4 hover:decoration-fd-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring';

const h2 = 'm-0 mt-12 text-2xl font-semibold tracking-tight';
const p = 'm-0 mt-4 leading-relaxed text-fd-foreground/85';

export default function AboutPage() {
  const { questions } = practiceIndex(), reported = questions.filter((q) => q.asked.length).length;
  const repo = `https://github.com/${gitConfig.user}/${gitConfig.repo}`;
  return (
    <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
      <article className="max-w-[70ch] pb-8 pt-12 lg:pt-16">
        <h1 className="m-0 text-4xl font-semibold tracking-tight sm:text-5xl">About AIConceptory</h1>

        <h2 className={h2}>What it is</h2>
        <p className={p}>
          AIConceptory is a free course in machine learning and AI engineering: a structured journey to understand,
          build and master artificial intelligence. Its tagline is &ldquo;From zero to AI engineer.&rdquo;
        </p>
        <p className={p}>
          There is no account and no paywall. Your progress is saved in your own browser, so nothing about you is
          stored on a server. You can save it as a file at the end of the{' '}
          <Link href="/map" className={linkClass}>
            course map
          </Link>
          , for example to take it to another computer.
        </p>

        <h2 className={h2}>Who it is for</h2>
        <p className={p}>
          Beginners who can write a little code and want a clear path into the field, and working engineers who want to
          fill gaps or prepare for ML and GenAI interviews. Each lesson starts from plain words and builds up to the
          maths and code, so you can stop at the depth you need.
        </p>

        <h2 className={h2}>How the course is built</h2>
        <p className={p}>
          The course has {moduleCount} modules and {allLessonIds.length} lessons, in eight parts plus an interview
          prep section that sits alongside them. Each lesson has the same parts: the explanation, something to try out, a
          notebook and interview questions, and nearly always short videos. See the{' '}
          <Link href="/map" className={linkClass}>
            course map
          </Link>{' '}
          for all of them, or practise the questions of the whole course on the{' '}
          <Link href="/practice" className={linkClass}>
            practice page
          </Link>
          .
        </p>

        <h2 className={h2}>How interview questions are researched</h2>
        <p className={p}>
          Each lesson gets its own fresh search of interview reports that candidates and companies have shared in
          public. Questions that keep coming up are kept and marked must know, often asked or senior level.
        </p>
        <p className={p}>
          Of the {questions.length.toLocaleString('en-GB')} questions, {reported.toLocaleString('en-GB')} are listed with the company
          and year of a report. These reports come from candidates and prep sites, and the companies haven&rsquo;t confirmed them.
          The others are practice questions on topics that are likely to come up. The people and most of the companies in
          the lessons&rsquo; stories are invented.
        </p>
        <p className={p}>
          Sources are linked, so you can read them yourself. Answers are written fresh rather than copied from anyone.
          Technical claims are checked against official documentation or the original paper. Each lesson shows when its
          questions were last researched, so you can tell how current they are.
        </p>

        <h2 className={h2}>Credits</h2>
        <p className={p}>
          The videos were made by other people, among them AI Engineer, IBM Technology, StatQuest, Andrej Karpathy and
          3Blue1Brown. They are embedded from YouTube, with the name of the creator below each one, and they stay theirs.
        </p>
        <p className={p}>
          The small pictures of clothes in some lessons are from{' '}
          <a href="https://github.com/zalandoresearch/fashion-mnist" className={linkClass} rel="noopener noreferrer">
            Fashion-MNIST
          </a>{' '}
          by Zalando Research (MIT licence). The site is built with Next.js and Fumadocs.
        </p>

        <h2 className={h2}>Who made it</h2>
        <p className={p}>
          Made by{' '}
          <a href="https://github.com/Rohit-Bhandari" className={linkClass} rel="noopener noreferrer">
            Rohit Bhandari
          </a>
          . The{' '}
          <a href={repo} className={linkClass} rel="noopener noreferrer">
            source code
          </a>{' '}
          is public. Found a mistake?{' '}
          <a href={issueUrl('Mistake: ')} className={linkClass} rel="noopener noreferrer">
            Report it on GitHub
          </a>
          , or use the link at the end of a lesson.
        </p>

        <h2 className={h2}>Licences</h2>
        <p className={p}>
          The code is under the{' '}
          <a href="https://opensource.org/license/mit" className={linkClass} rel="noopener noreferrer">
            MIT licence
          </a>
          . The lesson text is under{' '}
          <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" className={linkClass} rel="noopener noreferrer">
            CC BY-NC-SA 4.0
          </a>
          : you can share and adapt it with credit, not for commercial use, and under the same terms.
        </p>
      </article>
      <SiteFooter />
    </div>
  );
}
