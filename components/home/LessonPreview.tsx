import { curriculum } from '@/scripts/curriculum';

// A faithful, static miniature of the lesson template, using the real gradient descent lesson.
// Controls are drawn, not wired: nothing in here is focusable.

const foundations = curriculum.find((t) => t.slug === 'foundations')!;
const mathModule = foundations.modules.find((m) => m.slug === 'math')!;
const lesson = mathModule.lessons.find((l) => l.slug === 'optimisation-gradient-descent')!;
const nextLesson = curriculum[1].modules[0].lessons[0];

const fakeButton =
  'inline-flex items-center gap-1.5 rounded-md border border-fd-border px-2.5 py-1 text-xs text-fd-foreground';

export function LessonPreview() {
  return (
    <figure className="m-0">
      <div aria-hidden="true" className="overflow-hidden rounded-lg border border-fd-border bg-fd-card shadow-[0_1px_0_var(--color-fd-border)]">
        <div className="flex items-center gap-2 border-b border-fd-border px-4 py-2 text-xs text-fd-muted-foreground">
          <span>{foundations.title}</span>
          <span>/</span>
          <span>{mathModule.title}</span>
        </div>

        <div className="space-y-5 px-5 py-5 text-sm sm:px-7">
          <header>
            <ul className="m-0 flex list-none flex-wrap gap-x-3 gap-y-1 p-0 text-xs text-fd-muted-foreground">
              <li>Lesson {lesson.number}</li>
              <li>{lesson.minutes} min</li>
              <li className="capitalize">{lesson.difficulty}</li>
              {lesson.lab ? (
                <li>
                  <span>🛠️</span> Hands-on lab
                </li>
              ) : null}
            </ul>
            <p className="m-0 mt-1.5 text-xl font-semibold leading-snug tracking-tight">{lesson.title}</p>
          </header>

          <div className="space-y-2 leading-relaxed">
            <p className="m-0">
              Training a model means finding the weights that make the loss small. Gradient descent gets there one
              step at a time: work out which way the loss rises fastest, then step the other way.
            </p>
            <p className="m-0 text-center text-base italic">
              θ ← θ − η ∇L(θ)
            </p>
            <p className="m-0 text-fd-muted-foreground">
              The learning rate η sets the size of each step. Too big and you jump over the valley; too small and you
              never arrive.
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-md border border-fd-border bg-fd-background px-3 py-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-fd-foreground/70">
              <svg viewBox="0 0 12 12" className="ml-0.5 size-3">
                <path d="M2.5 1.5v9l8-4.5z" fill="currentColor" />
              </svg>
            </span>
            <span className="min-w-0">
              <span className="block truncate font-medium">Gradient descent, how neural networks learn</span>
              <span className="block text-xs text-fd-muted-foreground">3Blue1Brown · loads when you click</span>
            </span>
          </div>

          <div className="overflow-hidden rounded-md border border-fd-border">
            <pre className="m-0 overflow-x-auto bg-fd-background px-3 py-2.5 font-mono text-[0.75rem] leading-relaxed">
              <code>
                {'w, lr = np.array([-2.4, 1.4]), 0.1\n'}
                {'for step in range(100):\n'}
                {'    w = w - lr * grad(w)   # step downhill'}
              </code>
            </pre>
            <div className="flex justify-end border-t border-fd-border bg-fd-card px-3 py-1.5">
              <span className={fakeButton}>Open in Colab</span>
            </div>
          </div>

          <div>
            <p className="m-0 font-semibold">Common mistakes</p>
            <ul className="m-0 mt-1 list-disc space-y-0.5 pl-5">
              <li>A learning rate so large the loss grows instead of shrinking.</li>
              <li>Calling a model broken when it is only learning slowly.</li>
            </ul>
          </div>

          <div>
            <p className="m-0 font-semibold">Interview questions</p>
            <div className="mt-2 rounded-md border border-fd-border bg-fd-background px-3 py-2.5">
              <span className="inline-block rounded-full border border-fd-primary px-2 py-0.5 text-[0.6875rem] text-fd-primary">
                Must know
              </span>
              <p className="m-0 mt-1.5">Your training loss jumps around and then explodes. What do you check first?</p>
              <p className="m-0 mt-1 text-xs text-fd-muted-foreground">Answer hidden until you click</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-fd-border pt-4">
            <span className="rounded-md bg-fd-primary px-3 py-1.5 text-xs font-medium text-fd-primary-foreground">
              Mark as done
            </span>
            <span className="text-xs text-fd-muted-foreground">
              Next: {nextLesson.number} {nextLesson.title}
            </span>
          </div>
        </div>
      </div>
      <figcaption className="mt-3 text-sm text-fd-muted-foreground">
        Lesson {lesson.number}, {lesson.title}, shrunk down. Every lesson follows this order.
      </figcaption>
    </figure>
  );
}
