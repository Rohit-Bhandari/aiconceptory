import type { Metadata } from 'next';
import Link from 'next/link';
import { PracticeBoard } from '@/components/practice/PracticeBoard';
import { SiteFooter } from '@/components/home/SiteFooter';
import { practiceIndex } from '@/lib/qa-data';

export const metadata: Metadata = {
  title: 'Interview practice',
  description: 'All interview questions of the course on one page: filter them by topic, company and level, and practise ten at a time.',
  alternates: { canonical: '/practice' },
};

export default function PracticePage() {
  const { questions } = practiceIndex(), asked = questions.filter((q) => q.asked.length).length;
  return (
    <div className="mx-auto w-full max-w-4xl px-5 sm:px-8">
      <header className="pb-10 pt-12 lg:pt-16">
        <h1 className="m-0 text-4xl font-semibold tracking-tight sm:text-5xl">Interview practice</h1>
        <p className="m-0 mt-4 max-w-[60ch] text-lg leading-relaxed text-fd-foreground/85">
          All {questions.length.toLocaleString('en-GB')} questions of the course in one place. {asked.toLocaleString('en-GB')} of them come from
          interview reports. Your marks stay in this browser; on the <Link href="/map#your-progress" className="underline underline-offset-4">course map</Link>, you
          can save them as a file.
        </p>
      </header>
      <div className="pb-16"><PracticeBoard /></div>
      <SiteFooter />
    </div>
  );
}
