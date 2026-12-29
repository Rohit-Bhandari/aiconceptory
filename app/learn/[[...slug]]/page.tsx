import { source } from '@/lib/source';
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
  MarkdownCopyButton,
  ViewOptionsPopover,
} from 'fumadocs-ui/layouts/notebook/page';
import { notFound } from 'next/navigation';
import { getMDXComponents } from '@/components/mdx';
import type { Metadata } from 'next';
import { createRelativeLink } from 'fumadocs-ui/mdx';
import { getPageImageUrl, gitConfig, siteUrl } from '@/lib/shared';
import { AuthorLine } from '@/components/home/AuthorLine';
import { LessonHeader } from '@/components/lesson/LessonHeader';
import { PlannedLesson } from '@/components/lesson/PlannedLesson';
import { MarkDone } from '@/components/lesson/MarkDone';
import { ReportMistake } from '@/components/lesson/ReportMistake';
import { TrackVisit } from '@/components/lesson/TrackVisit';

export default async function Page(props: PageProps<'/learn/[[...slug]]'>) {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  const { body: MDX, toc } = await page.data.load();
  const published = page.data.status === 'published';
  const markdownUrl = `${page.url}.md`;

  return (
    <DocsPage toc={toc} full={page.data.full} footer={{ children: <div className="mt-6"><AuthorLine /></div> }}>
      <TrackVisit url={page.url} />
      <DocsTitle>{page.data.title}</DocsTitle>
      <DocsDescription className="mb-0">{page.data.description}</DocsDescription>
      <LessonHeader
        number={page.data.number}
        minutes={page.data.minutes}
        difficulty={page.data.difficulty}
        hot={page.data.hot}
        lab={page.data.lab}
      />
      {published ? (
        <div className="flex flex-row gap-2 items-center border-b pb-6">
          <MarkdownCopyButton markdownUrl={markdownUrl} />
          <ViewOptionsPopover
            markdownUrl={markdownUrl}
            githubUrl={`https://github.com/${gitConfig.user}/${gitConfig.repo}/blob/${gitConfig.branch}/content/learn/${encodeURI(page.path)}`}
          />
        </div>
      ) : null}
      {published ? (
        <>
          <DocsBody>
            <MDX
              components={getMDXComponents({
                // this allows you to link to other pages with relative file paths
                a: createRelativeLink(source, page),
              })}
            />
          </DocsBody>
          <div className="mt-8">
            <MarkDone id={page.data.id} />
            <ReportMistake lesson={`${page.data.number} ${page.data.title}`} url={new URL(page.url, siteUrl()).href} />
          </div>
        </>
      ) : (
        <PlannedLesson topics={page.data.topics} number={page.data.number} />
      )}
    </DocsPage>
  );
}

export async function generateStaticParams() {
  return source.generateParams();
}

export async function generateMetadata(props: PageProps<'/learn/[[...slug]]'>): Promise<Metadata> {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  return {
    title: page.data.title,
    description: page.data.description,
    alternates: { canonical: page.url },
    openGraph: {
      images: getPageImageUrl(page).url,
    },
  };
}
