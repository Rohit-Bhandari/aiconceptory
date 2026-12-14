# AIConceptory: guide for agents and contributors

AIConceptory is a free ML and AI engineering course site (27 modules, 199 lessons) built with Next.js and Fumadocs. Tagline: "From zero to AI engineer."

## How the curriculum works

- `scripts/curriculum.ts` is the plan: tabs, modules and lessons, each with an id, number, slug, title, description, minutes, difficulty and topics.
- `npm run seed` writes a stub `.mdx` for each lesson under `content/learn/<tab>/<module>/` plus `meta.json` files. Seeding never overwrites a lesson file that already exists, so it is safe to re-run.
- A stub has `status: planned` in its frontmatter and renders a "planned" page listing its topics. When a lesson is written, change `status` to `published`.
- When a lesson is written, set its real reading time as the optional last element of its entry in `scripts/curriculum.ts` and the same `minutes` in the `.mdx` frontmatter (a test checks they match).

## Lesson template

A published lesson contains, in order: the header (rendered from frontmatter), the explanation (plain words first, maths second), a `<VideoEmbed id="..." title="..." credit="..." />` (loads only on click), a `<Mermaid chart={`...`} />` diagram, code with `<OpenInColab notebook="notebooks/<module>/<name>.ipynb" />`, a "Common mistakes" list, an "Interview questions" section with `<InterviewQA lesson="<lesson-id>" />`. Mark as done and the next-lesson link are added by the page.

## Interview Q&A files

`content/qa/<lesson-id>.json`, validated by `lib/qa-schema.ts`:

- `lesson`: the lesson id. `researched` (optional): `YYYY-MM-DD`, shown only when present.
- `questions[]`: `id`, `tier` (`must`, `often` or `senior`), `question`, `tests`, `answer`, and optional `followUps[]`, `mistakes[]`, `sources[]` (URLs), `reported[]`.
- Split a long `answer` into short paragraphs with a blank line (`\n\n`).
- `tests/qa-files.test.ts` enforces the research brief for every lesson file: a `researched` date, 10 to 15 questions, at least one of each tier, a source and two follow-ups per question.
- Every `reported` entry is `{ company, year, source }` and needs a source link. Do not list a company or year without one.
- Questions must be researched fresh for each topic, not copied from a question bank.

## Progress

Stored in the visitor's browser only: `localStorage` key `aiconceptory:progress:v1` (one record per lesson: `lesson_id`, `status`, `completed_at`, `quiz_score`). Code is in `lib/progress.ts`.

## Commands

- `npm run dev`: dev server on port 3000.
- `npm run build`: production build (the site is fully static; there is no middleware).
- `npm test`: Vitest.
- `npm run seed`: create missing lesson stubs.

## Style rules

Light and dark colours come from `app/global.css`. Orange-red means action or "often asked in interviews" only; sage means done only. Sentence case headings, no all-caps labels. Free tools only. No personal email or secrets in the repo. Code is MIT; lesson text is CC BY-NC-SA 4.0.

## Fumadocs

APIs may differ from your memory, so check the docs for the task at hand:

- Writing pages: https://fumadocs.dev/docs/next/markdown.md
- Organizing pages and folders: https://fumadocs.dev/docs/next/page-conventions.md
- Customizing the UI: https://fumadocs.dev/docs/next/guides/customize-ui.md
- Theme and colors: https://fumadocs.dev/docs/ui/theme.md
- Upgrading: https://fumadocs.dev/docs/next/upgrade.md
- Every docs page: https://fumadocs.dev/llms.txt

This is a recent Next.js with breaking changes. Read the relevant guide in `node_modules/next/dist/docs/` before writing Next.js code.
