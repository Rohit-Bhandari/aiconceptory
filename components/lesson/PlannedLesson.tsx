export function PlannedLesson({ topics, number }: { topics: string[]; number?: string }) {
  return (
    <section className="my-6 max-w-[75ch] rounded-lg border border-dashed border-fd-border bg-fd-card p-5">
      <p className="m-0 text-lg font-semibold">Not written yet</p>
      <p className="mt-1 text-fd-muted-foreground">
        This lesson is on the way{number ? ` (lesson ${number} in the course order)` : ''}. Lessons are
        written in order, so earlier ones come first.
      </p>
      {topics.length > 0 ? (
        <>
          <h2 className="mb-2 mt-5 text-base font-semibold">What this lesson will cover</h2>
          <ul className="m-0 list-disc pl-5">
            {topics.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </>
      ) : null}
    </section>
  );
}
