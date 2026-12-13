import Link from 'next/link';
import { curriculum } from '@/scripts/curriculum';
import { firstPageUrl, lessonIds } from '@/lib/course-index';
import { PartProgress } from './PartProgress';

const BLURBS: Record<string, string> = {
  foundations: 'Your tools, Python for data, and the maths the rest of the course leans on.',
  'classical-ml': 'How models learn from data, how to judge them, and the algorithms that still run most of industry.',
  'deep-learning': 'Neural networks, from a single neuron up to the transformer.',
  llms: 'How large language models are trained, tuned, served and prompted.',
  rag: 'Letting a model answer from your own documents, from a first build to production.',
  agents: 'Models that use tools, keep memory and finish multi-step tasks without falling over.',
  production: 'Evaluating, shipping, monitoring and governing ML and LLM systems.',
  frontier: 'Where the field is heading: multimodal models, voice and physical AI.',
  'interview-prep': 'Coding, ML system design and behavioural rounds, practised with researched questions.',
};

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

export function CourseRoute() {
  return (
    <ol className="m-0 list-none p-0">
      {curriculum.map((tab, i) => {
        const part = tab.slug === 'interview-prep' ? null : i + 1;
        const ids = lessonIds(tab);
        const isLast = i === curriculum.length - 1;
        return (
          <li key={tab.slug} className="relative pb-9 pl-16 last:pb-0">
            {!isLast ? (
              <span
                aria-hidden="true"
                className={`absolute left-5 top-10 bottom-0 w-px ${
                  curriculum[i + 1].slug === 'interview-prep' ? 'border-l border-dashed border-fd-border' : 'bg-fd-border'
                }`}
              />
            ) : null}
            <span
              aria-hidden="true"
              className={`absolute left-0 top-0 flex size-10 items-center justify-center border text-base font-semibold tabular-nums ${
                part === null
                  ? 'rotate-45 rounded-sm border-fd-foreground/70 bg-fd-background'
                  : 'rounded-full border-fd-foreground/70 bg-fd-background'
              }`}
            >
              {part === null ? <span className="size-2.5 -rotate-45 rounded-[1px] bg-fd-foreground" /> : part}
            </span>
            <h3 className="m-0 pt-1.5 text-xl font-semibold leading-tight tracking-tight">
              <Link
                href={firstPageUrl(tab)}
                className="rounded-sm decoration-fd-muted-foreground/60 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-fd-ring"
              >
                {part !== null ? <span className="sr-only">Part {part}: </span> : null}
                {tab.title}
              </Link>
            </h3>
            <p className="m-0 mt-1.5 max-w-[60ch] text-fd-foreground/85">{BLURBS[tab.slug] ?? tab.description}</p>
            <p className="m-0 mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-fd-muted-foreground">
              <span>
                {part !== null ? `Part ${part} · ` : 'Alongside any part · '}
                {plural(tab.modules.length, 'module')} · {plural(ids.length, 'lesson')}
              </span>
              <PartProgress ids={ids} />
            </p>
          </li>
        );
      })}
    </ol>
  );
}
