# AIConceptory site shell: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A live, free-to-run course site with all 9 tabs, 27 modules and 199 lesson pages (greyed out until written), browser-saved progress, the lesson building blocks, a home page with a gradient-descent demo, and a course map.

**Architecture:** Fumadocs (notebook layout, tabs in the navbar) on Next.js. Lesson MDX files are the single source of truth: their frontmatter carries id, number, status, flags and planned topics. A one-time seed script writes the 199 stub files from `scripts/curriculum.ts`. A loader plugin decorates sidebar items from frontmatter; client components read progress from `localStorage`.

**Tech Stack:** Next.js 16, fumadocs-core/ui 16.20, fumadocs-mdx 16, Tailwind 4, TypeScript, zod, remark-math + rehype-katex, mermaid (lazy), vitest + jsdom, Playwright MCP for browser checks.

**Spec:** `docs/design/2026-12-13-site-shell.md`

## Global Constraints

- Name `AIConceptory`; tagline `From zero to AI engineer.`; description `A structured journey to understand, build and master artificial intelligence.`
- Free only: no paid services, no video files in the repo, YouTube embeds via `youtube-nocookie.com`, loaded on click.
- Colours (light / dark): paper `#F7F4EE`/`#1B1916`, ink `#24211C`/`#ECE6DA`, muted `#756E62`/`#8E877B`, orange-red `#C93F14`/`#FF6B3D`, sage `#527045`/`#8DAE7A` (light values darkened for WCAG AA), lines `#E6E0D4`/`#2C2925`.
- Orange-red means action or interview-hot only; sage means done only.
- Fonts: Instrument Sans (all text), JetBrains Mono (code only). Body line length ≤ ~75ch.
- No all-caps eyebrow labels; numbers only on parts, modules and lessons.
- One ambient animation only (home demo); respect `prefers-reduced-motion`.
- Progress record shape: `{ lesson_id, status, completed_at, quiz_score }`.
- No personal email or secrets in the repo; commits use the GitHub no-reply address.
- Licence: MIT for code, CC BY-NC-SA 4.0 for lesson text.

## Review Focus

1. Corrupted or old `localStorage` data → the site must load with empty progress, not crash (test in Task 3).
2. A lesson id renamed or removed after someone saved progress → ignored, never counted (test in Task 3).
3. Clicking a greyed lesson → its page must open and show the planned topics, not a 404 (test in Task 2 + browser check in Task 8).
4. Phone width (375px) → tabs and sidebar reachable through the menu, no sideways scrolling (Task 8).
5. JavaScript slow or off → lesson text still readable; video shows a link, not a blank box (Task 4 test).

---

### Task 1: Project scaffold, theme and math

**Files:**
- Create: whole Fumadocs scaffold (`app/`, `components/`, `lib/`, `content/`, configs) from `create-fumadocs-app --template +next+fuma-docs-mdx`
- Modify: `lib/shared.ts` (appName `AIConceptory`, `docsRoute = '/learn'`, gitConfig user `Rohit-Bhandari`, repo `aiconceptory`), `app/layout.tsx` (fonts), `app/global.css` (tokens, grid paper), `app/learn/layout.tsx` (notebook layout, `tabMode="navbar"`), `lib/source.ts` (math plugins)
- Create: `.gitattributes` (`* text=auto eol=lf`), `LICENSE` (MIT), `LICENSE-CONTENT.md` (CC BY-NC-SA 4.0), `README.md`, `vitest.config.ts`

- [ ] Step 1: Scaffold into a temp folder, copy everything except `.git` into the repo, rename `app/docs` → `app/learn`, `npm install`.
- [ ] Step 2: Add `remark-math`, `rehype-katex`, `katex`, `zod`, `vitest`, `jsdom`, `@testing-library/react`; wire math via `defineDocs({ docs: { mdxOptions } })`, import `katex/dist/katex.min.css` in root layout.
- [ ] Step 3: Set theme tokens in `global.css` by overriding `--color-fd-*` (background=paper, foreground=ink, muted-foreground=muted, primary=orange-red, border=lines) for light and `.dark`; add `--color-done` (sage). Graph paper: 24px grid with 1px lines at the lines colour, ~50% opacity, on `body` only.
- [ ] Step 4: Run `npm run build`. Expected: build succeeds.
- [ ] Step 5: Commit `Scaffold AIConceptory on Fumadocs with theme and math`.

### Task 2: Curriculum data and 199 lesson stubs

**Files:**
- Create: `scripts/curriculum.ts` (the lesson list from the spec appendix plus 2–4 planned topics per lesson), `scripts/seed-lessons.ts`, `lib/lesson-schema.ts`, `tests/curriculum.test.ts`
- Generated: `content/learn/<tab>/meta.json`, `content/learn/<tab>/<module>/meta.json`, `content/learn/<tab>/<module>/<lesson>.mdx`

**Interfaces:**
- Produces: `curriculum: Tab[]` where `Tab = { slug, title, icon, modules: Module[] }`, `Module = { number: number, slug, title, hot?: boolean, lessons: Lesson[] }`, `Lesson = { id, number: string, slug, title, hot?: boolean, lab?: boolean, minutes: number, difficulty: 'beginner'|'intermediate'|'advanced', topics: string[] }`.
- Produces: `lessonFrontmatter` zod schema = `pageSchema.extend({ id: z.string(), number: z.string(), status: z.enum(['planned','published']).default('planned'), hot: z.boolean().default(false), lab: z.boolean().default(false), minutes: z.number(), difficulty: z.enum([...]), topics: z.array(z.string()).default([]), qaResearched: z.string().optional() })`.
- Lesson `id` = `<module number>-<lesson slug>` e.g. `0-numpy`; tab meta.json has `root: true`.

- [ ] Step 1: Write `tests/curriculum.test.ts`: 9 tabs; 27 modules numbered 0–26 with no gaps; 199 lessons; all ids unique; all slugs unique within a module; every lesson has ≥ 2 topics; every `number` starts with its module number.
- [ ] Step 2: Run `npx vitest run tests/curriculum.test.ts`. Expected: FAIL (module missing).
- [ ] Step 3: Write `scripts/curriculum.ts`; run tests until PASS.
- [ ] Step 4: Write `seed-lessons.ts`: writes meta.json files always, writes a lesson `.mdx` only if missing (never overwrites written lessons). Stub body empty; frontmatter carries everything. Add `npm run seed`.
- [ ] Step 5: Add test: running the seed twice does not change an existing file with `status: published` (use a temp dir via an `outDir` argument).
- [ ] Step 6: Run seed, `npm run build`. Expected: build succeeds; 199 lesson routes generated.
- [ ] Step 7: Commit `Add curriculum data and seed 199 lesson pages`.

### Task 3: Progress store

**Files:**
- Create: `lib/progress.ts`, `tests/progress.test.ts`

**Interfaces:**
- Produces: `type ProgressRecord = { lesson_id: string; status: 'done'; completed_at: string; quiz_score: number | null }`; `readProgress(): Record<string, ProgressRecord>`; `markDone(id: string): void`; `markNotDone(id: string): void`; `isDone(id: string): boolean`; `useProgress(): Record<string, ProgressRecord>` (React hook, `useSyncExternalStore`, updates across tabs via `storage` event); `lastVisited` helpers `setLastVisited(url: string)`, `getLastVisited(): string | null`. Storage key `aiconceptory:progress:v1`.

- [ ] Step 1: Tests: `markDone('0-numpy')` then `readProgress()['0-numpy'].status === 'done'` with ISO `completed_at` and `quiz_score === null`; `markNotDone` removes it; key holds `"{not json"` → `readProgress()` returns `{}`; key holds an array or wrong shape → `{}`; `countDone(progress, knownIds)` ignores ids not in `knownIds`.
- [ ] Step 2: Run; expect FAIL. Step 3: implement (also export `countDone(progress, ids: string[]): number`). Step 4: run; expect PASS.
- [ ] Step 5: Commit `Add browser progress store`.

### Task 4: Lesson page template and MDX building blocks

**Files:**
- Modify: `app/learn/[[...slug]]/page.tsx`, `components/mdx.tsx`
- Create: `components/lesson/LessonHeader.tsx`, `PlannedLesson.tsx`, `MarkDone.tsx`, `VideoEmbed.tsx`, `InterviewQA.tsx`, `Mermaid.tsx`, `OpenInColab.tsx`, `Callout` reuse from Fumadocs; `lib/qa-schema.ts`; `content/qa/` (JSON per lesson); `tests/components.test.tsx`

**Interfaces:**
- Consumes: frontmatter from Task 2, `useProgress/markDone` from Task 3.
- Produces MDX components: `<VideoEmbed id="" title="" start? end? credit? />`, `<InterviewQA lesson="<lesson id>" />` reading `content/qa/<id>.json` validated by `qaSchema` (`{ lesson, researched, questions: [{ id, tier: 'must'|'often'|'senior', question, tests, answer, followUps: string[], mistakes: string[], reported: [{ company, year, source }], sources: string[] }] }`), `<Mermaid chart="" />`, `<OpenInColab notebook="path/in/repo.ipynb" />`.
- Page shows: header (number, minutes, difficulty, 🔥, 🛠️) → if `planned`: `<PlannedLesson topics>` with "Not written yet" and what it will cover; else MDX body → `<MarkDone id>` + Fumadocs previous/next footer.

- [ ] Step 1: Tests: `VideoEmbed` renders a button and a plain link to the YouTube page before click, and an iframe whose src starts with `https://www.youtube-nocookie.com/embed/` after click; `InterviewQA` hides each answer until its question is clicked and shows the tier label; `PlannedLesson` lists every topic; `MarkDone` toggles text between "Mark as done" and "Done" and writes progress.
- [ ] Step 2: Run; expect FAIL. Step 3: implement. Step 4: run; expect PASS.
- [ ] Step 5: Write the one published sample page `content/learn/foundations/start-here.mdx` ("How AIConceptory works"), using every block with real content: a short gradient-descent explanation with KaTeX, a 3Blue1Brown embed (credited), a Mermaid diagram of the lesson flow, a Colab button, and 3 sample interview questions in `content/qa/start-here.json` clearly marked as a format sample.
- [ ] Step 6: `npm run build`. Expected: succeeds.
- [ ] Step 7: Commit `Add lesson template and building blocks`.

### Task 5: Sidebar status

**Files:**
- Modify: `lib/source.ts` (loader plugin), Create: `components/lesson/SidebarBadge.tsx`

**Interfaces:**
- Consumes: frontmatter `id`, `status`, `hot`; `useProgress` from Task 3.
- Produces: each sidebar lesson item named `<SidebarBadge id status hot>{title}</SidebarBadge>`: planned → muted text; hot → small 🔥; done → sage tick.

- [ ] Step 1: Implement plugin with `transformPageTree.file` reading `this.storage.read(filePath)`.
- [ ] Step 2: Verify in dev server: a planned lesson is muted, start-here is normal, marking it done shows a tick without reload.
- [ ] Step 3: Commit `Show lesson status in sidebar`.

### Task 6: Home page

**Files:**
- Modify: `app/(home)/page.tsx`, `app/(home)/layout.tsx`
- Create: `components/home/LossLandscape.tsx`, `components/home/CourseRoute.tsx`, `components/home/ContinueCard.tsx`, `components/home/Faq.tsx`, `lib/descent.ts`, `tests/descent.test.ts`

**Interfaces:**
- Produces: `step(p: {x:number,y:number}, lr: number): {x,y}` and `run(start, lr, steps): {x,y}[]` for a fixed 2-D loss `f(x,y)` with one wide valley (exact function: builder's choice, must have a single minimum the ball settles in for lr = 0.1 and diverges for lr = 1.1).
- Sections in order: hero (wordmark, tagline, description, Start learning button to `/learn/foundations/start-here`, the loss landscape demo with a learning-rate slider and a one-line live caption: "Settling", "Overshooting", "Too slow") → course route (8 parts + Interview Prep, numbered, module count each, progress if any) → what a lesson looks like (static preview of the template) → continue card (only if progress exists) → FAQ (4 questions) → footer (GitHub, licence).

- [ ] Step 1: Tests in `descent.test.ts`: lr 0.1 from a fixed start ends within 0.05 of the minimum after 100 steps; lr 1.1 ends farther from the minimum than it started; lr 0.001 moves less than 10% of the distance in 100 steps.
- [ ] Step 2: Run; FAIL. Step 3: implement `lib/descent.ts`; PASS.
- [ ] Step 4: Build the sections; demo is SVG contours + ball, animates only after the slider moves or Play is pressed, and shows the end state immediately under reduced motion.
- [ ] Step 5: Commit `Add home page with gradient descent demo`.

### Task 7: Course map and About pages

**Files:**
- Create: `app/(home)/map/page.tsx`, `components/map/ModuleProgress.tsx`, `app/(home)/about/page.tsx`

- [ ] Step 1: Course map lists every tab → module with lesson count, written count, and a sage progress ring from `useProgress` + `countDone`.
- [ ] Step 2: About page: what AIConceptory is, who it is for, how interview questions are researched (the brief, in plain words), credits, licence.
- [ ] Step 3: Add both to the navbar links; build passes. Commit `Add course map and about pages`.

### Task 8: Browser check

- [ ] Step 1: `npm run build && npm start`; with Playwright check desktop (1440×900) and phone (375×812), light and dark: home, start-here, a planned lesson (e.g. `/learn/rag/rag-foundations/chunking-strategies`), course map, about, search (Ctrl K finds "chunking"). Screenshot each; fix what looks wrong.
- [ ] Step 2: Keyboard: Tab through home and a lesson, focus always visible.
- [ ] Step 3: `npx vitest run` all PASS; `npm run build` passes; repo has no `.mp4`/`.mov` and no personal email (`git grep -n "@gmail"` empty).
- [ ] Step 4: Commit fixes.

### Task 9: Publish (needs the user)

- [ ] Step 1: Ask the user before creating the public GitHub repo `aiconceptory`; then `gh repo create aiconceptory --public --source . --push`.
- [ ] Step 2: User runs `npx vercel login` once; then `npx vercel --prod` links the project and deploys; connect the GitHub repo for auto-deploys.
- [ ] Step 3: Open the live URL, repeat the Task 8 smoke check on it.
