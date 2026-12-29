const QUESTIONS: { q: string; a: string }[] = [
  {
    q: 'Is it free?',
    a: 'Yes, all of it. There is no account, no paywall and no trial. Your progress is saved in your own browser, so nothing about you is stored on a server.',
  },
  {
    q: 'Who is it for?',
    a: 'Anyone who wants to build AI systems for a living: students, software engineers moving into ML, and people preparing for ML or AI engineering interviews. If you can write a little code in any language, you can start at Part 1.',
  },
  {
    q: 'Do I need maths?',
    a: 'School algebra is enough to begin. Part 1 teaches the linear algebra, calculus and probability the course uses, with a picture first and the notation after.',
  },
  {
    q: 'How are the interview questions researched?',
    a: 'Each lesson gets its own fresh search of interview reports that candidates and companies have shared in public. Questions that keep coming up are kept and marked must know, often asked or senior level. If a company was reported, you see its name, the year and the source. The others are practice questions on topics that are likely to come up.',
  },
];

export function Faq() {
  return (
    <div className="divide-y divide-fd-border border-y border-fd-border">
      {QUESTIONS.map(({ q, a }) => (
        <details key={q} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-lg font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring [&::-webkit-details-marker]:hidden">
            {q}
            <svg
              viewBox="0 0 16 16"
              aria-hidden="true"
              className="size-4 shrink-0 text-fd-muted-foreground transition-transform group-open:rotate-45 motion-reduce:transition-none"
            >
              <path d="M8 2v12M2 8h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </summary>
          <p className="m-0 max-w-[65ch] pb-5 text-fd-foreground/85">{a}</p>
        </details>
      ))}
    </div>
  );
}
